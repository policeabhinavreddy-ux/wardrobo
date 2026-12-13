/**
 * Wardrobo — 15-Second Animated Intro Controller
 * Pure vanilla ES module using Web Animations API + Web Audio API.
 * Reuses figures.js cast & clothingData.js metadata.
 * Animates strictly transform & opacity + CSS variable outfit recoloring.
 */

import { createFigureSvg, CAST_PRESETS } from "./figures.js";
import { classifyClothingType } from "./clothingData.js";

/* ============================================================================
   Configurable Constants (Timings & Colors)
   ============================================================================ */
export const SESSION_KEY = "wardrobo_intro_seen";
export const TOTAL_DURATION_MS = 15000;
export const REDUCED_DURATION_MS = 2000;

export const INTRO_COLORS = {
  base: "#F0EEE9",
  ink: "#18202B",
  brand: "#FF6B35",
  cobalt: "#0047AB",
  emerald: "#00A896",
  gold: "#F4C542",
  mustard: "#E1AD01",
  fuchsia: "#F72585",
  violet: "#7209B7",
  coral: "#EB6147",
  rose: "#B76E79"
};

export const TIMING = {
  logoStart: 0,
  logoEnd: 2200,
  runwayStart: 2200,
  runwayEnd: 5400,
  layerStart: 5400,
  layerEnd: 8200,
  festiveStart: 8200,
  festiveEnd: 11200,
  scanStart: 11200,
  scanEnd: 13000,
  lineupStart: 13000,
  lineupEnd: 13800,
  finaleStart: 13800,
  finaleEnd: 15000
};

/* ============================================================================
   Synthesized Web Audio Beat (Starts Muted, Zero Audio Files)
   ============================================================================ */
class IntroSynthAudio {
  constructor() {
    this.ctx = null;
    this.muted = true;
    this.lastBeatIndex = -1;
  }

  setMuted(isMuted) {
    this.muted = isMuted;
    if (!isMuted) this.ensureContext();
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return this.ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    this.ctx = new AudioCtx();
    return this.ctx;
  }

  reset() {
    this.lastBeatIndex = -1;
  }

  tick(elapsedMs) {
    if (this.muted || elapsedMs < 0 || elapsedMs >= TOTAL_DURATION_MS) return;
    const stepMs = 250;
    const beatIndex = Math.floor(elapsedMs / stepMs);
    if (beatIndex === this.lastBeatIndex) return;
    this.lastBeatIndex = beatIndex;

    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== "running") return;

    const now = ctx.currentTime;
    if (beatIndex % 2 === 0) this.playKick(ctx, now);
    else this.playHat(ctx, now);

    const scale = [261.63, 329.63, 392.0, 493.88, 523.25, 392.0, 329.63, 440.0];
    this.playPluck(ctx, now, scale[beatIndex % scale.length]);
  }

  playKick(ctx, time) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(135, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);
    gain.gain.setValueAtTime(0.16, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
    osc.connect(gain).connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.14);
  }

  playHat(ctx, time) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1400, time);
    gain.gain.setValueAtTime(0.025, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);
    osc.connect(gain).connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.05);
  }

  playPluck(ctx, time, freq) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.05, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
    osc.connect(gain).connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.19);
  }
}

/* ============================================================================
   Intro Controller
   ============================================================================ */
export function initIntro({ replayTriggerEl = null, extraTriggerEls = [] } = {}) {
  const overlay = document.getElementById("wardrobo-intro");
  if (!overlay) return null;

  const skipBtn = document.getElementById("intro-skip-btn");
  const muteBtn = document.getElementById("intro-mute-btn");
  const getStartedBtn = document.getElementById("intro-get-started");
  const festiveBg = document.getElementById("intro-festive-bg");
  const wipeBand = document.getElementById("intro-wipe-band");

  const scenes = {
    ring: document.getElementById("intro-scene-ring"),
    runway: document.getElementById("intro-scene-runway"),
    layer: document.getElementById("intro-scene-layer"),
    festive: document.getElementById("intro-scene-festive"),
    scan: document.getElementById("intro-scene-scan"),
    lineup: document.getElementById("intro-scene-lineup"),
    finale: document.getElementById("intro-scene-finale")
  };

  const audio = new IntroSynthAudio();
  let activeAnimations = [];
  let cues = [];
  let rafId = null;
  let elapsedMs = 0;
  let lastTickTs = null;
  let isPlaying = false;
  let isPausedByVisibility = false;
  let reducedTimer = null;

  const domRefs = preloadCastAndScenes();

  function preloadCastAndScenes() {
    const runwayHost = document.getElementById("intro-runway-row");
    const runwayConfig = [
      { preset: CAST_PRESETS[0], dataId: "t-shirt" },
      { preset: CAST_PRESETS[1], dataId: "blazer" },
      { preset: CAST_PRESETS[2], dataId: "polo" }
    ];

    const runwayFigures = runwayConfig.map(({ preset, dataId }, idx) => {
      const meta = classifyClothingType(dataId);
      const slot = document.createElement("div");
      slot.className = "runway-slot";
      const svg = createFigureSvg({ ...preset, id: `runway-fig-${idx}` });
      const sweep = document.createElement("span");
      sweep.className = "paint-sweep";
      const caption = document.createElement("span");
      caption.className = "runway-caption";
      caption.textContent = meta ? `${meta.name} · ${meta.layerRole}` : preset.name;
      slot.appendChild(svg);
      slot.appendChild(sweep);
      slot.appendChild(caption);
      runwayHost.appendChild(slot);
      return { slot, svg, sweep };
    });

    const layerHost = document.getElementById("intro-layer-figure");
    const layerSvg = createFigureSvg({
      id: "intro-center-layer-svg",
      skinTone: "#C68642",
      hairStyle: "side-part",
      hairColor: "#1A1423",
      bodyType: "athletic",
      top: "shirt",
      midLayer: "cardigan",
      outerLayer: "blazer",
      bottom: "chinos",
      footwear: "loafers",
      colors: {
        top: "#FFFFFF",
        mid: INTRO_COLORS.mustard,
        outer: INTRO_COLORS.cobalt,
        bottom: "#0E1527",
        shoes: INTRO_COLORS.emerald
      }
    });
    layerHost.appendChild(layerSvg);

    const festiveHost = document.getElementById("intro-festive-grid");
    const festiveIndices = [4, 5, 6, 7];
    const festiveFigures = festiveIndices.map((castIdx, idx) => {
      const slot = document.createElement("div");
      slot.className = "festive-slot";
      const svg = createFigureSvg({ ...CAST_PRESETS[castIdx], id: `festive-fig-${idx}` });
      slot.appendChild(svg);
      festiveHost.appendChild(slot);
      return { slot, svg };
    });

    const scanHost = document.getElementById("intro-scan-figure");
    const scanSvg = createFigureSvg({
      ...CAST_PRESETS[6],
      id: "intro-scan-fig-svg",
      colors: {
        top: INTRO_COLORS.violet,
        bottom: "#0E1527",
        shoes: "#F0EEE9"
      }
    });
    scanHost.appendChild(scanSvg);

    const lineupHost = document.getElementById("intro-lineup-grid");
    const lineupFigures = CAST_PRESETS.map((spec, idx) => {
      const slot = document.createElement("div");
      slot.className = "lineup-slot";
      const svg = createFigureSvg({ ...spec, id: `lineup-fig-${idx}` });
      slot.appendChild(svg);
      lineupHost.appendChild(slot);
      return { slot, svg };
    });

    return {
      runwayFigures,
      layerSvg,
      layerBase: layerSvg.querySelector('[data-part="base"]'),
      layerMid: layerSvg.querySelector('[data-part="mid"]'),
      layerOuter: layerSvg.querySelector('[data-part="outer"]'),
      festiveFigures,
      scanSvg,
      lineupFigures
    };
  }

  function clearAnimations() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (reducedTimer) {
      clearTimeout(reducedTimer);
      reducedTimer = null;
    }
    activeAnimations.forEach((anim) => {
      try { anim.cancel(); } catch {}
    });
    activeAnimations = [];
    cues = [];
    isPlaying = false;
  }

  function trackAnim(el, keyframes, options) {
    if (!el || typeof el.animate !== "function") return null;
    const anim = el.animate(keyframes, { fill: "both", ...options });
    activeAnimations.push(anim);
    return anim;
  }

  function addCue(atMs, fn) {
    cues.push({ atMs, fired: false, fn });
  }

  function resetVisualStates() {
    overlay.classList.remove("is-leaving", "is-reduced");
    Object.values(scenes).forEach((s) => {
      if (s) {
        s.style.opacity = "0";
        s.style.pointerEvents = "none";
      }
    });
    if (festiveBg) festiveBg.style.opacity = "0";
    if (wipeBand) wipeBand.style.opacity = "0";

    domRefs.runwayFigures.forEach((f, idx) => {
      const c = CAST_PRESETS[idx].colors;
      f.svg.style.setProperty("--fig-top", c.top);
      f.svg.style.setProperty("--fig-bottom", c.bottom);
      if (c.outer) f.svg.style.setProperty("--fig-outer", c.outer);
    });

    domRefs.scanSvg.style.setProperty("--fig-top", INTRO_COLORS.violet);
    domRefs.scanSvg.style.setProperty("--fig-bottom", "#0E1527");
    domRefs.scanSvg.style.setProperty("--fig-shoes", "#F0EEE9");

    domRefs.layerSvg.style.setProperty("--fig-top", "#FFFFFF");
    domRefs.layerSvg.style.setProperty("--fig-mid", INTRO_COLORS.mustard);
    domRefs.layerSvg.style.setProperty("--fig-outer", INTRO_COLORS.cobalt);
  }

  function buildFullTimeline() {
    resetVisualStates();
    audio.reset();

    // ----------------------------------------------------------------------
    // 0.0 - 2.2s: Wardrobo logo draws in -> pulsing dot -> spinning ring
    // ----------------------------------------------------------------------
    const dot = document.getElementById("intro-dot-core");
    const ring = document.getElementById("intro-ring-burst");
    const drawLogo = document.getElementById("intro-draw-logo");

    trackAnim(scenes.ring, [
      { opacity: 1, offset: 0 },
      { opacity: 1, offset: 0.9 },
      { opacity: 0, offset: 1 }
    ], { delay: TIMING.logoStart, duration: 2200 });

    if (drawLogo) {
      drawLogo.querySelectorAll(".w-stroke").forEach((stroke, idx) => {
        trackAnim(stroke, [
          { strokeDashoffset: 54 },
          { strokeDashoffset: 0 }
        ], { delay: idx * 170, duration: 360, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      });
      const hook = drawLogo.querySelector(".w-hook");
      trackAnim(hook, [
        { strokeDashoffset: 56, opacity: 0 },
        { strokeDashoffset: 0, opacity: 1 }
      ], { delay: 720, duration: 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });

      trackAnim(drawLogo, [
        { opacity: 1, transform: "scale(1)" },
        { opacity: 1, transform: "scale(1.04)", offset: 0.72 },
        { opacity: 0, transform: "scale(0.92)" }
      ], { delay: 0, duration: 1550 });
    }

    trackAnim(dot, [
      { opacity: 0, transform: "scale(0.3)" },
      { opacity: 1, transform: "scale(1.3)", offset: 0.45 },
      { opacity: 0, transform: "scale(2.1)" }
    ], { delay: 1100, duration: 600, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });

    trackAnim(ring, [
      { opacity: 0, transform: "scale(0.25) rotate(0deg)" },
      { opacity: 1, transform: "scale(1.05) rotate(200deg)", offset: 0.45 },
      { opacity: 0, transform: "scale(1.6) rotate(360deg)" }
    ], { delay: 1380, duration: 820, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });

    // ----------------------------------------------------------------------
    // 2.2 - 5.4s: Swatch stream + 3-figure runway with color-changing outfits
    // ----------------------------------------------------------------------
    trackAnim(scenes.runway, [
      { opacity: 0, offset: 0 },
      { opacity: 1, offset: 0.06 },
      { opacity: 1, offset: 0.92 },
      { opacity: 0, offset: 1 }
    ], { delay: TIMING.runwayStart, duration: 3200 });

    document.querySelectorAll(".stream-swatch").forEach((sw, idx) => {
      const xOffset = (idx - 2.5) * 44;
      trackAnim(sw, [
        { opacity: 0, transform: "translateX(0px) scale(0.3)" },
        { opacity: 1, transform: `translateX(${xOffset}px) scale(1)`, offset: 0.35 },
        { opacity: 0, transform: `translateX(${xOffset * 1.4}px) scale(0.75)` }
      ], { delay: 2240 + idx * 60, duration: 1700, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    });

    const entryOffsets = ["-120px", "100px", "120px"];
    domRefs.runwayFigures.forEach((fig, idx) => {
      const startTransform = idx === 1
        ? "translateY(80px) scale(0.92)"
        : `translateX(${entryOffsets[idx]}) scale(0.94)`;
      trackAnim(fig.slot, [
        { opacity: 0, transform: startTransform },
        { opacity: 1, transform: "translate(0, 0) scale(1)" }
      ], { delay: 2400 + idx * 180, duration: 750, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });

      trackAnim(fig.sweep, [
        { opacity: 0, transform: "translateX(-110%)" },
        { opacity: 0.9, transform: "translateX(0%)", offset: 0.45 },
        { opacity: 0, transform: "translateX(110%)" }
      ], { delay: 3350 + idx * 360, duration: 620, easing: "ease-in-out" });
    });

    addCue(3520, () => {
      domRefs.runwayFigures[0].svg.style.setProperty("--fig-top", INTRO_COLORS.coral);
      domRefs.runwayFigures[0].svg.style.setProperty("--fig-bottom", "#0E1527");
    });
    addCue(3920, () => {
      domRefs.runwayFigures[1].svg.style.setProperty("--fig-outer", INTRO_COLORS.emerald);
      domRefs.runwayFigures[1].svg.style.setProperty("--fig-bottom", "#18202B");
    });
    addCue(4320, () => {
      domRefs.runwayFigures[2].svg.style.setProperty("--fig-top", INTRO_COLORS.cobalt);
      domRefs.runwayFigures[2].svg.style.setProperty("--fig-bottom", "#F0EEE9");
    });

    // ----------------------------------------------------------------------
    // 5.4 - 8.2s: Base / Mid / Outer layering scene
    // ----------------------------------------------------------------------
    trackAnim(scenes.layer, [
      { opacity: 0, offset: 0 },
      { opacity: 1, offset: 0.08 },
      { opacity: 1, offset: 0.92 },
      { opacity: 0, offset: 1 }
    ], { delay: TIMING.layerStart, duration: 2800 });

    trackAnim(domRefs.layerBase, [
      { opacity: 0, transform: "scale(0.86)" },
      { opacity: 1, transform: "scale(1)" }
    ], { delay: 5480, duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });

    trackAnim(domRefs.layerMid, [
      { opacity: 0, transform: "translateY(-18px) scale(0.95)" },
      { opacity: 1, transform: "translateY(0) scale(1)" }
    ], { delay: 6120, duration: 440, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });

    trackAnim(domRefs.layerOuter, [
      { opacity: 0, transform: "translateY(-24px) scale(1.04)" },
      { opacity: 1, transform: "translateY(0) scale(1)" }
    ], { delay: 6760, duration: 460, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });

    ["base", "mid", "outer"].forEach((key, idx) => {
      const labelEl = document.querySelector(`.layer-tag[data-layer-label="${key}"]`);
      trackAnim(labelEl, [
        { opacity: 0, transform: "translateY(10px) scale(0.88)" },
        { opacity: 1, transform: "translateY(0) scale(1)" }
      ], { delay: 5560 + idx * 620, duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    });

    addCue(7350, () => {
      domRefs.layerSvg.style.setProperty("--fig-top", "#FFFFFF");
      domRefs.layerSvg.style.setProperty("--fig-mid", INTRO_COLORS.emerald);
      domRefs.layerSvg.style.setProperty("--fig-outer", "#0E1527");
    });

    const sparkle = document.getElementById("intro-sparkle");
    trackAnim(sparkle, [
      { opacity: 0, transform: "scale(0.2) rotate(0deg)" },
      { opacity: 1, transform: "scale(1.2) rotate(90deg)", offset: 0.45 },
      { opacity: 0, transform: "scale(0.6) rotate(180deg)" }
    ], { delay: 7340, duration: 660, easing: "ease-out" });

    // ----------------------------------------------------------------------
    // 8.2 - 11.2s: Indian wear twirl (Saree, Lehenga, Kurta, Sherwani)
    // ----------------------------------------------------------------------
    trackAnim(festiveBg, [
      { opacity: 0 },
      { opacity: 1, offset: 0.16 },
      { opacity: 1, offset: 0.86 },
      { opacity: 0 }
    ], { delay: TIMING.festiveStart, duration: 3000 });

    trackAnim(scenes.festive, [
      { opacity: 0, offset: 0 },
      { opacity: 1, offset: 0.08 },
      { opacity: 1, offset: 0.92 },
      { opacity: 0, offset: 1 }
    ], { delay: TIMING.festiveStart, duration: 3000 });

    domRefs.festiveFigures.forEach((f, idx) => {
      if (idx <= 1) {
        trackAnim(f.slot, [
          { opacity: 0, transform: "translateY(16px) scaleX(1)" },
          { opacity: 1, transform: "translateY(0) scaleX(1)", offset: 0.14 },
          { opacity: 1, transform: "translateY(-8px) scaleX(-0.92)", offset: 0.48 },
          { opacity: 1, transform: "translateY(0) scaleX(1)", offset: 0.8 },
          { opacity: 1, transform: "translateY(0) scaleX(1)" }
        ], { delay: 8260 + idx * 110, duration: 2700, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      } else {
        trackAnim(f.slot, [
          { opacity: 0, transform: "translateY(18px) scale(0.94)" },
          { opacity: 1, transform: "translateY(0) scale(1)", offset: 0.25 },
          { opacity: 1, transform: "translateY(-4px) scale(1.02)", offset: 0.65 },
          { opacity: 1, transform: "translateY(0) scale(1)" }
        ], { delay: 8380 + idx * 90, duration: 2550, easing: "ease-out" });
      }
    });

    addCue(9150, () => {
      domRefs.festiveFigures[0].svg.style.setProperty("--fig-bottom", INTRO_COLORS.coral);
      domRefs.festiveFigures[0].svg.style.setProperty("--fig-accent", INTRO_COLORS.gold);
      domRefs.festiveFigures[1].svg.style.setProperty("--fig-top", INTRO_COLORS.fuchsia);
      domRefs.festiveFigures[1].svg.style.setProperty("--fig-bottom", INTRO_COLORS.emerald);
      domRefs.festiveFigures[2].svg.style.setProperty("--fig-top", INTRO_COLORS.mustard);
      domRefs.festiveFigures[3].svg.style.setProperty("--fig-outer", INTRO_COLORS.violet);
    });

    addCue(10150, () => {
      domRefs.festiveFigures[0].svg.style.setProperty("--fig-bottom", INTRO_COLORS.emerald);
      domRefs.festiveFigures[0].svg.style.setProperty("--fig-accent", INTRO_COLORS.fuchsia);
      domRefs.festiveFigures[1].svg.style.setProperty("--fig-bottom", INTRO_COLORS.violet);
      domRefs.festiveFigures[2].svg.style.setProperty("--fig-top", INTRO_COLORS.coral);
      domRefs.festiveFigures[3].svg.style.setProperty("--fig-outer", INTRO_COLORS.fuchsia);
    });

    // ----------------------------------------------------------------------
    // 11.2 - 13.0s: Camera scan tag "Mustard #E1AD01" + instant recolor
    // ----------------------------------------------------------------------
    trackAnim(scenes.scan, [
      { opacity: 0, offset: 0 },
      { opacity: 1, offset: 0.08 },
      { opacity: 1, offset: 0.9 },
      { opacity: 0, offset: 1 }
    ], { delay: TIMING.scanStart, duration: 1800 });

    const reticle = document.getElementById("intro-reticle");
    trackAnim(reticle, [
      { opacity: 0, transform: "translate(-48px, -20px) scale(1.3)" },
      { opacity: 1, transform: "translate(32px, 12px) scale(1.05)", offset: 0.4 },
      { opacity: 1, transform: "translate(0px, 0px) scale(0.92)", offset: 0.7 },
      { opacity: 0, transform: "translate(0px, 0px) scale(1.1)" }
    ], { delay: 11260, duration: 1500, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });

    const detectTag = document.getElementById("intro-detect-tag");
    trackAnim(detectTag, [
      { opacity: 0, transform: "translateY(10px) scale(0.8)" },
      { opacity: 1, transform: "translateY(0) scale(1)" }
    ], { delay: 11850, duration: 360, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });

    addCue(11920, () => {
      domRefs.scanSvg.style.setProperty("--fig-top", INTRO_COLORS.mustard);
      domRefs.scanSvg.style.setProperty("--fig-bottom", "#0E1527");
      domRefs.scanSvg.style.setProperty("--fig-shoes", INTRO_COLORS.emerald);
    });

    // ----------------------------------------------------------------------
    // 13.0 - 13.8s: All 8 figures lineup + rippling palette bar
    // ----------------------------------------------------------------------
    trackAnim(scenes.lineup, [
      { opacity: 0, offset: 0 },
      { opacity: 1, offset: 0.1 },
      { opacity: 1, offset: 0.9 },
      { opacity: 0, offset: 1 }
    ], { delay: TIMING.lineupStart, duration: 800 });

    domRefs.lineupFigures.forEach((f, idx) => {
      trackAnim(f.slot, [
        { opacity: 0, transform: "translateY(20px) scale(0.88)" },
        { opacity: 1, transform: "translateY(0) scale(1)" }
      ], { delay: 13010 + idx * 32, duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    });

    document.querySelectorAll(".palette-pill").forEach((pill, idx) => {
      trackAnim(pill, [
        { transform: "translateY(0px) scale(1)" },
        { transform: "translateY(-10px) scale(1.18)", offset: 0.5 },
        { transform: "translateY(0px) scale(1)" }
      ], { delay: 13160 + idx * 55, duration: 420, easing: "ease-in-out" });
    });

    // ----------------------------------------------------------------------
    // 13.8 - 15.0s: Wipe -> Wardrobo logo + tagline + "Get started"
    // ----------------------------------------------------------------------
    trackAnim(wipeBand, [
      { opacity: 0, transform: "translateX(-110%)" },
      { opacity: 0.92, transform: "translateX(0%)", offset: 0.45 },
      { opacity: 0, transform: "translateX(110%)" }
    ], { delay: TIMING.finaleStart, duration: 420, easing: "cubic-bezier(0.4, 0, 0.2, 1)" });

    trackAnim(scenes.finale, [
      { opacity: 0 },
      { opacity: 1 }
    ], { delay: 13960, duration: 220 });

    addCue(13960, () => {
      scenes.finale.style.pointerEvents = "auto";
    });

    document.querySelectorAll(".word-letter").forEach((letter, idx) => {
      trackAnim(letter, [
        { opacity: 0, transform: "translateY(-36px) scale(0.85)" },
        { opacity: 1, transform: "translateY(0) scale(1)" }
      ], { delay: 13980 + idx * 45, duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    });

    const tagline = document.getElementById("intro-tagline");
    trackAnim(tagline, [
      { opacity: 0, transform: "translateY(12px)" },
      { opacity: 1, transform: "translateY(0)" }
    ], { delay: 14360, duration: 320, easing: "ease-out" });

    trackAnim(getStartedBtn, [
      { opacity: 0, transform: "translateY(14px) scale(0.9)" },
      { opacity: 1, transform: "translateY(0) scale(1)" }
    ], { delay: 14520, duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }

  function finishIntro() {
    clearAnimations();
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {}
    overlay.classList.add("is-leaving");
    setTimeout(() => {
      overlay.hidden = true;
      overlay.classList.remove("is-leaving", "is-reduced");
    }, 440);
  }

  function stepClock(now) {
    if (!isPlaying || isPausedByVisibility) return;
    if (lastTickTs === null) lastTickTs = now;
    const dt = Math.min(80, now - lastTickTs);
    lastTickTs = now;
    elapsedMs += dt;

    cues.forEach((cue) => {
      if (!cue.fired && elapsedMs >= cue.atMs) {
        cue.fired = true;
        cue.fn();
      }
    });

    audio.tick(elapsedMs);

    if (elapsedMs >= TOTAL_DURATION_MS) {
      finishIntro();
      return;
    }

    rafId = requestAnimationFrame(stepClock);
  }

  function startIntro(force = false) {
    const alreadySeen = (() => {
      try {
        return sessionStorage.getItem(SESSION_KEY) === "1";
      } catch {
        return false;
      }
    })();

    if (!force && alreadySeen) {
      overlay.hidden = true;
      return;
    }

    clearAnimations();
    overlay.hidden = false;

    const prefersReduced = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      resetVisualStates();
      overlay.classList.add("is-reduced");
      reducedTimer = setTimeout(finishIntro, REDUCED_DURATION_MS);
      return;
    }

    elapsedMs = 0;
    lastTickTs = null;
    isPlaying = true;
    isPausedByVisibility = document.visibilityState === "hidden";

    buildFullTimeline();

    if (isPausedByVisibility) {
      activeAnimations.forEach((a) => a.pause());
    } else {
      rafId = requestAnimationFrame(stepClock);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!isPlaying) return;
    if (document.visibilityState === "hidden") {
      isPausedByVisibility = true;
      lastTickTs = null;
      activeAnimations.forEach((a) => a.pause());
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else if (isPausedByVisibility) {
      isPausedByVisibility = false;
      lastTickTs = null;
      activeAnimations.forEach((a) => a.play());
      rafId = requestAnimationFrame(stepClock);
    }
  });

  if (skipBtn) skipBtn.addEventListener("click", finishIntro);
  if (getStartedBtn) getStartedBtn.addEventListener("click", finishIntro);

  if (muteBtn) {
    muteBtn.addEventListener("click", () => {
      const nextMuted = !audio.muted;
      audio.setMuted(nextMuted);
      muteBtn.setAttribute("aria-pressed", String(!nextMuted));
      muteBtn.querySelector(".mute-label").textContent = nextMuted ? "Sound off" : "Sound on";
    });
  }

  const triggers = [replayTriggerEl, ...extraTriggerEls].filter(Boolean);
  triggers.forEach((el) => {
    el.addEventListener("click", () => {
      startIntro(true);
    });
  });

  startIntro(false);

  return {
    replay: () => startIntro(true),
    skip: finishIntro
  };
}
