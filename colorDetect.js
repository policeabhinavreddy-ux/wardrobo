/**
 * ColorMatch — On-Device Camera & Image Color Detection (Phase 3)
 * Uses getUserMedia (facingMode: "environment") + image file fallback.
 * Performs 30x30px region sampling, glare/shadow filtering, per-channel median,
 * k-means top-3 dominant color extraction, and RGB -> CIE LAB Delta E naming.
 * All pixels stay strictly in memory on-device; nothing is uploaded.
 */

import { findNearestNamedColor, rgbToHex, hexToRgb } from "./colorEngine.js";

/** Compute median of a numeric array. */
function median(values) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

/**
 * Sample a ~30x30 pixel region around (normX, normY) in [0, 1] from a source canvas/image/video.
 * Ignores near-pure white/black glare pixels when sufficient mid-tone pixels exist,
 * then computes the median per channel (R, G, B) to reduce sensor noise.
 */
export function sampleRegionColor(sourceEl, sourceWidth, sourceHeight, normX = 0.5, normY = 0.5, boxSize = 30) {
  const canvas = document.createElement("canvas");
  const w = Math.max(1, Math.min(boxSize, sourceWidth));
  const h = Math.max(1, Math.min(boxSize, sourceHeight));
  canvas.width = w;
  canvas.height = h;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const cx = Math.round(normX * sourceWidth);
  const cy = Math.round(normY * sourceHeight);
  const sx = Math.max(0, Math.min(sourceWidth - w, cx - Math.floor(w / 2)));
  const sy = Math.max(0, Math.min(sourceHeight - h, cy - Math.floor(h / 2)));

  ctx.drawImage(sourceEl, sx, sy, w, h, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;

  const filteredR = [];
  const filteredG = [];
  const filteredB = [];
  const allR = [];
  const allG = [];
  const allB = [];

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a < 128) continue;

    allR.push(r);
    allG.push(g);
    allB.push(b);

    // Ignore near-pure white glare and near-pure black shadow clipping
    const isNearWhite = r > 244 && g > 244 && b > 244;
    const isNearBlack = r < 12 && g < 12 && b < 12;
    if (!isNearWhite && !isNearBlack) {
      filteredR.push(r);
      filteredG.push(g);
      filteredB.push(b);
    }
  }

  // Fallback to all pixels if garment genuinely is pure white/black
  const useFiltered = filteredR.length >= Math.max(8, allR.length * 0.15);
  const rMed = median(useFiltered ? filteredR : allR);
  const gMed = median(useFiltered ? filteredG : allG);
  const bMed = median(useFiltered ? filteredB : allB);

  return analyzeRgbColor(rMed, gMed, bMed);
}

/**
 * Extract top K (default 3) dominant colors from a frozen frame / uploaded image
 * using lightweight deterministic on-device k-means clustering.
 */
export function extractDominantColors(sourceEl, sourceWidth, sourceHeight, k = 3) {
  const targetMax = 120;
  const scale = Math.min(1, targetMax / Math.max(sourceWidth, sourceHeight));
  const w = Math.max(16, Math.round(sourceWidth * scale));
  const h = Math.max(16, Math.round(sourceHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(sourceEl, 0, 0, w, h);

  const data = ctx.getImageData(0, 0, w, h).data;
  const pixels = [];
  const fallbackPixels = [];

  // Focus slightly inward (10% margin) to favor the garment over edges
  const xMin = Math.floor(w * 0.1);
  const xMax = Math.ceil(w * 0.9);
  const yMin = Math.floor(h * 0.1);
  const yMax = Math.ceil(h * 0.9);

  for (let y = yMin; y < yMax; y += 2) {
    for (let x = xMin; x < xMax; x += 2) {
      const idx = (y * w + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];
      if (a < 128) continue;

      fallbackPixels.push([r, g, b]);
      const isNearWhite = r > 246 && g > 246 && b > 246;
      const isNearBlack = r < 10 && g < 10 && b < 10;
      if (!isNearWhite && !isNearBlack) {
        pixels.push([r, g, b]);
      }
    }
  }

  const samples = pixels.length >= 24 ? pixels : fallbackPixels;
  if (samples.length === 0) {
    return [analyzeRgbColor(128, 128, 128)];
  }

  // Deterministic initialization spread evenly across sample indices
  const actualK = Math.min(k, samples.length);
  let centroids = [];
  for (let i = 0; i < actualK; i++) {
    const sampleIdx = Math.floor((i * samples.length) / actualK);
    centroids.push([...samples[sampleIdx]]);
  }

  const assignments = new Array(samples.length).fill(0);

  for (let iter = 0; iter < 8; iter++) {
    // Assign step
    for (let i = 0; i < samples.length; i++) {
      const p = samples[i];
      let bestC = 0;
      let bestDist = Infinity;
      for (let c = 0; c < actualK; c++) {
        const ctr = centroids[c];
        const d =
          (p[0] - ctr[0]) * (p[0] - ctr[0]) +
          (p[1] - ctr[1]) * (p[1] - ctr[1]) +
          (p[2] - ctr[2]) * (p[2] - ctr[2]);
        if (d < bestDist) {
          bestDist = d;
          bestC = c;
        }
      }
      assignments[i] = bestC;
    }

    // Update step
    const sums = Array.from({ length: actualK }, () => [0, 0, 0, 0]);
    for (let i = 0; i < samples.length; i++) {
      const c = assignments[i];
      sums[c][0] += samples[i][0];
      sums[c][1] += samples[i][1];
      sums[c][2] += samples[i][2];
      sums[c][3] += 1;
    }

    centroids = centroids.map((old, c) => {
      const count = sums[c][3];
      if (count === 0) return old;
      return [
        Math.round(sums[c][0] / count),
        Math.round(sums[c][1] / count),
        Math.round(sums[c][2] / count)
      ];
    });
  }

  // Count cluster sizes and sort descending
  const counts = new Array(actualK).fill(0);
  assignments.forEach((c) => { counts[c] += 1; });

  const clusters = centroids
    .map((rgb, idx) => ({
      rgb,
      share: Math.round((counts[idx] / samples.length) * 100)
    }))
    .filter((c) => c.share > 0)
    .sort((a, b) => b.share - a.share);

  // Deduplicate clusters that map to the exact same named color and are very close
  const results = [];
  clusters.forEach((cl) => {
    const analyzed = analyzeRgbColor(cl.rgb[0], cl.rgb[1], cl.rgb[2]);
    const duplicate = results.find((r) => r.nearest.id === analyzed.nearest.id);
    if (duplicate) {
      duplicate.share += cl.share;
    } else {
      results.push({ ...analyzed, share: cl.share });
    }
  });

  return results.slice(0, 3);
}

/**
 * Analyze raw RGB or hex into named clothing color via LAB Delta E.
 */
export function analyzeRgbColor(r, g, b) {
  const hex = rgbToHex(r, g, b);
  const nearestResult = findNearestNamedColor(r, g, b);
  return {
    r,
    g,
    b,
    sampledHex: hex,
    nearest: nearestResult.color,
    deltaE: nearestResult.deltaE,
    confidenceNote: nearestResult.confidenceNote
  };
}

export function analyzeHexColor(hex) {
  const { r, g, b } = hexToRgb(hex);
  return analyzeRgbColor(r, g, b);
}

/**
 * Start rear camera (`facingMode: "environment"`) cleanly with automatic
 * fallback to default camera and clear error messages.
 */
export async function startCameraStream(videoEl) {
  if (!window.isSecureContext && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
    throw new Error("Camera access requires HTTPS or localhost. Use the photo upload option below instead.");
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error("Camera API is unavailable in this browser. Use the photo upload fallback below.");
  }

  videoEl.setAttribute("playsinline", "");
  videoEl.muted = true;

  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    });
  } catch (err) {
    if (err && (err.name === "OverconstrainedError" || err.name === "ConstraintNotSatisfiedError")) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      } catch (fallbackErr) {
        err = fallbackErr;
      }
    }
    if (!stream) {
      if (err && err.name === "NotAllowedError") {
        throw new Error("Camera permission was denied. Allow camera access or use the photo upload fallback below.");
      }
      if (err && err.name === "NotFoundError") {
        throw new Error("No camera device was detected. Upload or capture a photo using the fallback below.");
      }
      if (err && err.name === "NotReadableError") {
        throw new Error("Camera is busy in another app. Close other camera apps or use photo upload below.");
      }
      throw new Error("Could not start camera (" + (err && err.message ? err.message : "unknown error") + "). Use photo upload instead.");
    }
  }

  videoEl.srcObject = stream;
  await new Promise((resolve) => {
    if (videoEl.readyState >= 1) {
      resolve();
      return;
    }
    const timer = setTimeout(resolve, 1500);
    videoEl.addEventListener("loadedmetadata", () => {
      clearTimeout(timer);
      resolve();
    }, { once: true });
  });
  await videoEl.play();
  return stream;
}

/**
 * Stop an active MediaStream and detach it from the video element.
 */
export function stopCameraStream(stream, videoEl) {
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
  }
  if (videoEl) {
    videoEl.srcObject = null;
  }
}
