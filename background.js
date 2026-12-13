/**
 * Wardrobo — Continuous Light Animated Background Controller
 * Manages 20 floating inline-SVG fabric motifs on desktop and 10 on mobile,
 * smooth Men / Women / Indian wear theme transitions, and automatic pause
 * when the browser tab is hidden or prefers-reduced-motion is active.
 */

/* ============================================================================
   Configurable Constants (Easy to tweak counts, speeds & palette)
   ============================================================================ */
export const BG_COUNTS = {
  desktop: 20,
  mobile: 10,
  mobileBreakpointPx: 768
};

export const BG_TIMINGS = {
  minRiseSec: 18,
  maxRiseSec: 34
};

export const BG_THEME_COLORS = {
  men: ["#0E1527", "#0047AB", "#A3947D", "#EB6147"],
  women: ["#B76E79", "#9A7BB0", "#4F3037", "#E7D8F1"],
  indian: ["#F72585", "#7209B7", "#F4C542", "#00A896"]
};

const SVG_NS = "http://www.w3.org/2000/svg";

/** Inline SVG motif builders (zero external images) */
const MOTIF_SHAPES = {
  hanger: () => `
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M24 14c0-3.5 3.5-5.5 5.8-3 2 2.2-.8 5.2-5.8 7L8 31h32L24 18"/>
    </svg>`,
  button: () => `
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="24" cy="24" r="15"/>
      <circle cx="19.5" cy="19.5" r="1.8" fill="currentColor"/>
      <circle cx="28.5" cy="19.5" r="1.8" fill="currentColor"/>
      <circle cx="19.5" cy="28.5" r="1.8" fill="currentColor"/>
      <circle cx="28.5" cy="28.5" r="1.8" fill="currentColor"/>
    </svg>`,
  spool: () => `
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <rect x="12" y="9" width="24" height="5" rx="2"/>
      <rect x="12" y="34" width="24" height="5" rx="2"/>
      <rect x="15" y="14" width="18" height="20"/>
      <line x1="15" y1="20" x2="33" y2="20"/>
      <line x1="15" y1="26" x2="33" y2="26"/>
    </svg>`,
  swatch: () => `
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
      <rect x="10" y="10" width="20" height="26" rx="3" fill="currentColor" fill-opacity="0.16"/>
      <rect x="18" y="13" width="20" height="26" rx="3"/>
    </svg>`,
  needleLoop: () => `
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
      <path d="M10 38 L36 12"/>
      <ellipse cx="35" cy="13" rx="2" ry="4" transform="rotate(45 35 13)"/>
      <path d="M36 12 C42 7, 42 25, 29 27 C16 29, 17 40, 8 41" stroke-dasharray="3 3"/>
    </svg>`,
  geometricDiamond: () => `
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2">
      <polygon points="24 6 42 24 24 42 6 24"/>
      <rect x="17" y="17" width="14" height="14"/>
    </svg>`,
  flowingCurve: () => `
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <path d="M8 32 C16 14, 32 34, 40 14"/>
      <path d="M10 38 C18 22, 30 38, 38 22" opacity="0.65"/>
      <circle cx="24" cy="16" r="5"/>
    </svg>`,
  paisley: () => `
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <path d="M26 8 C35 12, 38 25, 30 35 C23 42, 12 38, 13 27 C14 19, 24 18, 25 11 C25 9, 25 8, 26 8 Z"/>
      <circle cx="23" cy="28" r="4.5"/>
    </svg>`
};

function getThemeShapePool(mode, indianWear) {
  if (indianWear) {
    return ["paisley", "swatch", "needleLoop", "button", "flowingCurve"];
  }
  if (mode === "women") {
    return ["flowingCurve", "hanger", "swatch", "needleLoop", "button"];
  }
  return ["geometricDiamond", "hanger", "button", "spool", "swatch"];
}

/**
 * Initialize the continuous animated background inside `#creative-bg`.
 */
export function initContinuousBackground() {
  const container = document.getElementById("creative-bg");
  const floatingHost = document.getElementById("bg-floating-items");
  if (!container || !floatingHost) {
    return { setTheme: () => {}, destroy: () => {} };
  }

  let currentMode = "men";
  let currentIndian = false;
  let lastBucket = null;

  function renderFloatingItems() {
    const isMobile = window.innerWidth < BG_COUNTS.mobileBreakpointPx;
    const count = isMobile ? BG_COUNTS.mobile : BG_COUNTS.desktop;
    const shapes = getThemeShapePool(currentMode, currentIndian);
    const palette = currentIndian
      ? BG_THEME_COLORS.indian
      : currentMode === "women"
        ? BG_THEME_COLORS.women
        : BG_THEME_COLORS.men;

    floatingHost.innerHTML = "";
    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const shapeKey = shapes[i % shapes.length];
      const item = document.createElement("span");
      item.className = "floating-fabric-item";

      // Deterministic, well-spaced layout so no random overlap clusters occur
      const leftPct = ((i * 37 + 7) % 92) + 3;
      const sizePx = 30 + ((i * 11) % 26);
      const durationSec = BG_TIMINGS.minRiseSec + ((i * 5) % (BG_TIMINGS.maxRiseSec - BG_TIMINGS.minRiseSec));
      const delaySec = -((i * 3.1) % durationSec);
      const startRot = ((i * 29) % 40) - 20;

      item.style.left = `${leftPct}%`;
      item.style.width = `${sizePx}px`;
      item.style.height = `${sizePx}px`;
      item.style.color = palette[i % palette.length];
      item.style.setProperty("--float-dur", `${durationSec}s`);
      item.style.setProperty("--float-delay", `${delaySec.toFixed(1)}s`);
      item.style.setProperty("--float-rot", `${startRot}deg`);

      const builder = MOTIF_SHAPES[shapeKey] || MOTIF_SHAPES.hanger;
      item.innerHTML = builder();
      frag.appendChild(item);
    }

    floatingHost.appendChild(frag);
    lastBucket = isMobile ? "mobile" : "desktop";
  }

  function updateVisibilityPause() {
    const hidden = document.visibilityState === "hidden";
    document.documentElement.classList.toggle("is-tab-hidden", hidden);
  }

  const onResize = () => {
    const nextBucket = window.innerWidth < BG_COUNTS.mobileBreakpointPx ? "mobile" : "desktop";
    if (nextBucket !== lastBucket) {
      renderFloatingItems();
    }
  };

  document.addEventListener("visibilitychange", updateVisibilityPause);
  window.addEventListener("resize", onResize, { passive: true });

  renderFloatingItems();
  updateVisibilityPause();

  return {
    setTheme: ({ mode, indianWear }) => {
      const nextMode = mode === "women" ? "women" : "men";
      const nextIndian = Boolean(indianWear);
      if (nextMode === currentMode && nextIndian === currentIndian) return;
      currentMode = nextMode;
      currentIndian = nextIndian;
      renderFloatingItems();
    },
    destroy: () => {
      document.removeEventListener("visibilitychange", updateVisibilityPause);
      window.removeEventListener("resize", onResize);
    }
  };
}
