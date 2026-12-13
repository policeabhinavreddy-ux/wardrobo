/**
 * Wardrobo Intro — Reusable Inline SVG Figure Generator
 * Builds flat, modern, stylized human figures with customizable:
 * skinTone, hairStyle, hairColor, bodyType, top, midLayer, outerLayer,
 * bottom, footwear, and CSS-variable-driven outfit colors (--fig-*).
 * Zero external images or brand logos.
 */

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
  return node;
}

/** Body width & shoulder scale modifiers */
const BODY_PROPS = {
  slim: { shoulderW: 36, waistW: 26, hipW: 30 },
  athletic: { shoulderW: 44, waistW: 30, hipW: 33 },
  broad: { shoulderW: 48, waistW: 36, hipW: 38 },
  curvy: { shoulderW: 36, waistW: 25, hipW: 40 },
  petite: { shoulderW: 33, waistW: 25, hipW: 31 }
};

/** Build hair back and front paths for diverse hairstyles */
function buildHair(hairStyle, hairColor) {
  const g = svgEl("g", { class: "fig-hair" });
  const fill = hairColor || "#1E1926";

  if (hairStyle === "curly-afro") {
    g.appendChild(svgEl("circle", { cx: 80, cy: 40, r: 24, fill }));
    g.appendChild(svgEl("circle", { cx: 63, cy: 38, r: 11, fill }));
    g.appendChild(svgEl("circle", { cx: 97, cy: 38, r: 11, fill }));
  } else if (hairStyle === "long-waves") {
    g.appendChild(svgEl("path", {
      d: "M56 44 C52 16, 108 16, 104 44 L109 102 C96 106, 64 106, 51 102 Z",
      fill
    }));
  } else if (hairStyle === "bun") {
    g.appendChild(svgEl("circle", { cx: 80, cy: 17, r: 11, fill }));
    g.appendChild(svgEl("path", {
      d: "M60 40 C60 20, 100 20, 100 40 C94 31, 66 31, 60 40 Z",
      fill
    }));
  } else if (hairStyle === "bob") {
    g.appendChild(svgEl("path", {
      d: "M56 42 C56 18, 104 18, 104 42 L106 72 C95 76, 65 76, 54 72 Z",
      fill
    }));
  } else if (hairStyle === "braid") {
    g.appendChild(svgEl("path", {
      d: "M58 42 C58 19, 102 19, 102 42 L104 66 L56 66 Z",
      fill
    }));
    g.appendChild(svgEl("path", {
      d: "M94 64 C104 78, 102 96, 98 112 L90 110 C94 94, 94 78, 88 64 Z",
      fill
    }));
  } else if (hairStyle === "quiff") {
    g.appendChild(svgEl("path", {
      d: "M60 40 C58 20, 96 13, 103 34 C96 36, 70 30, 60 40 Z",
      fill
    }));
  } else if (hairStyle === "side-part") {
    g.appendChild(svgEl("path", {
      d: "M59 42 C59 20, 101 20, 101 42 C93 29, 70 29, 59 42 Z",
      fill
    }));
  } else {
    // short-fade
    g.appendChild(svgEl("path", {
      d: "M61 40 C61 21, 99 21, 99 40 C92 31, 68 31, 61 40 Z",
      fill
    }));
  }
  return g;
}

/** Build bottom garment shapes bound to --fig-bottom */
function buildBottom(bottomType, bp, midY = 160) {
  const g = svgEl("g", { class: "fig-part fig-bottom-group", "data-part": "bottom" });
  const hw = bp.hipW;
  const xL = 80 - hw;
  const xR = 80 + hw;

  if (bottomType === "lehenga") {
    g.appendChild(svgEl("path", {
      d: `M${80 - bp.waistW} ${midY} L${80 + bp.waistW} ${midY} L${80 + hw + 22} 274 L${80 - hw - 22} 274 Z`,
      fill: "var(--fig-bottom)",
      stroke: "rgba(15, 11, 46, 0.35)",
      "stroke-width": "1.6"
    }));
    // Decorative hemline border
    g.appendChild(svgEl("path", {
      d: `M${80 - hw - 20} 262 L${80 + hw + 20} 262 L${80 + hw + 22} 274 L${80 - hw - 22} 274 Z`,
      fill: "var(--fig-accent, #E1AD01)",
      opacity: "0.85"
    }));
  } else if (bottomType === "saree") {
    g.appendChild(svgEl("path", {
      d: `M${80 - bp.waistW} ${midY} L${80 + bp.waistW} ${midY} L${xR + 10} 274 L${xL - 8} 274 Z`,
      fill: "var(--fig-bottom)",
      stroke: "rgba(15, 11, 46, 0.35)",
      "stroke-width": "1.6"
    }));
    // Pleat lines
    g.appendChild(svgEl("line", { x1: 74, y1: midY + 8, x2: 70, y2: 272, stroke: "rgba(255,255,255,0.28)", "stroke-width": "1.5" }));
    g.appendChild(svgEl("line", { x1: 82, y1: midY + 8, x2: 81, y2: 272, stroke: "rgba(255,255,255,0.28)", "stroke-width": "1.5" }));
  } else if (bottomType === "skirt") {
    g.appendChild(svgEl("path", {
      d: `M${80 - bp.waistW} ${midY} L${80 + bp.waistW} ${midY} L${xR + 12} 238 L${xL - 12} 238 Z`,
      fill: "var(--fig-bottom)"
    }));
  } else if (bottomType === "dhoti-pyjama") {
    // Tapered churidar / dhoti-pyjama silhouette
    g.appendChild(svgEl("path", {
      d: `M${xL} ${midY} L${xR} ${midY} L${xR + 6} 214 L94 274 L82 274 L80 206 L78 274 L66 274 L${xL - 6} 214 Z`,
      fill: "var(--fig-bottom)",
      stroke: "rgba(15, 11, 46, 0.25)",
      "stroke-width": "1.4"
    }));
  } else {
    // jeans / trousers / chinos
    const flare = bottomType === "jeans" ? 2 : bottomType === "trousers" ? 3 : 0;
    g.appendChild(svgEl("path", {
      d: `M${xL} ${midY} L${xR} ${midY} L${xR + flare} 274 L85 274 L80 202 L75 274 L${xL - flare} 274 Z`,
      fill: "var(--fig-bottom)",
      stroke: "rgba(15, 11, 46, 0.25)",
      "stroke-width": "1.4"
    }));
  }
  return g;
}

/** Build footwear shapes bound to --fig-shoes */
function buildFootwear(footwear, bp) {
  const g = svgEl("g", { class: "fig-part fig-footwear-group", "data-part": "footwear" });
  const heelH = footwear === "heels" ? 12 : 8;
  g.appendChild(svgEl("path", {
    d: `M${62 - (bp.hipW - 30) * 0.3} 274 L77 274 L77 ${282 + (heelH - 8)} L52 ${282 + (heelH - 8)} C49 ${282 + (heelH - 8)}, 50 276, 56 274 Z`,
    fill: "var(--fig-shoes)"
  }));
  g.appendChild(svgEl("path", {
    d: `M83 274 L${98 + (bp.hipW - 30) * 0.3} 274 L${104 + (bp.hipW - 30) * 0.3} 274 C110 276, 111 ${282 + (heelH - 8)}, 108 ${282 + (heelH - 8)} L83 ${282 + (heelH - 8)} Z`,
    fill: "var(--fig-shoes)"
  }));
  return g;
}

/** Build base top layer bound to --fig-top */
function buildTop(topType, bp) {
  const g = svgEl("g", { class: "fig-part fig-top-group", "data-part": "base" });
  const sw = bp.shoulderW;
  const ww = bp.waistW;

  if (topType === "choli") {
    g.appendChild(svgEl("path", {
      d: `M${80 - sw} 76 L${80 + sw} 76 L${80 + sw + 16} 102 L${80 + sw + 4} 112 L${80 + ww} 104 L${80 + ww} 138 L${80 - ww} 138 L${80 - sw - 4} 112 L${80 - sw - 16} 102 Z`,
      fill: "var(--fig-top)"
    }));
  } else if (topType === "kurta") {
    // Long straight kurta tunic reaching mid-thigh
    g.appendChild(svgEl("path", {
      d: `M${80 - sw} 76 L${80 + sw} 76 L${80 + sw + 20} 112 L${80 + sw + 10} 156 L${80 + ww + 4} 152 L${80 + ww + 8} 206 L${80 - ww - 8} 206 L${80 - ww - 4} 152 L${80 - sw - 10} 156 L${80 - sw - 20} 112 Z`,
      fill: "var(--fig-top)",
      stroke: "rgba(15, 11, 46, 0.22)",
      "stroke-width": "1.4"
    }));
    g.appendChild(svgEl("line", { x1: 80, y1: 78, x2: 80, y2: 112, stroke: "rgba(255,255,255,0.35)", "stroke-width": "2" }));
  } else if (topType === "hoodie") {
    g.appendChild(svgEl("path", {
      d: `M${80 - sw - 2} 75 Q80 62 ${80 + sw + 2} 75 L${80 + sw + 22} 112 L${80 + sw + 12} 158 L${80 + ww + 4} 154 L${80 + ww + 4} 166 L${80 - ww - 4} 166 L${80 - ww - 4} 154 L${80 - sw - 12} 158 L${80 - sw - 22} 112 Z`,
      fill: "var(--fig-top)"
    }));
    // Hoodie kangaroo pocket & drawstrings
    g.appendChild(svgEl("path", {
      d: `M${80 - ww + 5} 138 L${80 + ww - 5} 138 L${80 + ww - 2} 158 L${80 - ww + 2} 158 Z`,
      fill: "rgba(0,0,0,0.14)"
    }));
    g.appendChild(svgEl("line", { x1: 75, y1: 80, x2: 75, y2: 102, stroke: "rgba(255,255,255,0.65)", "stroke-width": "1.8" }));
    g.appendChild(svgEl("line", { x1: 85, y1: 80, x2: 85, y2: 102, stroke: "rgba(255,255,255,0.65)", "stroke-width": "1.8" }));
  } else {
    // tee / polo / shirt / blouse
    const sleeveEnd = topType === "shirt" || topType === "blouse" ? 156 : 114;
    const sleeveX = topType === "shirt" || topType === "blouse" ? sw + 18 : sw + 16;
    g.appendChild(svgEl("path", {
      d: `M${80 - sw} 76 L${80 + sw} 76 L${80 + sleeveX} ${sleeveEnd} L${80 + sw + 6} ${sleeveEnd + 4} L${80 + ww + 3} 142 L${80 + ww + 3} 164 L${80 - ww - 3} 164 L${80 - ww - 3} 142 L${80 - sw - 6} ${sleeveEnd + 4} L${80 - sleeveX} ${sleeveEnd} Z`,
      fill: "var(--fig-top)",
      stroke: "rgba(15, 11, 46, 0.2)",
      "stroke-width": "1.3"
    }));
    if (topType === "polo" || topType === "shirt") {
      g.appendChild(svgEl("path", { d: "M70 76 L80 91 L90 76", fill: "none", stroke: "rgba(255,255,255,0.45)", "stroke-width": "1.8" }));
    }
  }
  return g;
}

/** Build mid layer bound to --fig-mid */
function buildMidLayer(midType, bp) {
  const g = svgEl("g", { class: "fig-part fig-mid-group", "data-part": "mid" });
  if (!midType || midType === "none") return g;
  const sw = bp.shoulderW + 1;
  const ww = bp.waistW + 3;

  if (midType === "vest" || midType === "nehru") {
    g.appendChild(svgEl("path", {
      d: `M${80 - sw + 6} 76 L${80 - 8} 76 L80 102 L${80 + 8} 76 L${80 + sw - 6} 76 L${80 + ww + 2} 162 L${80 - ww - 2} 162 Z`,
      fill: "var(--fig-mid)",
      stroke: "rgba(15, 11, 46, 0.25)",
      "stroke-width": "1.4"
    }));
  } else {
    // cardigan / sweater
    g.appendChild(svgEl("path", {
      d: `M${80 - sw} 78 L${80 - 10} 78 L80 104 L${80 + 10} 78 L${80 + sw} 78 L${80 + sw + 18} 152 L${80 + sw + 6} 154 L${80 + ww + 2} 140 L${80 + ww + 2} 164 L${80 - ww - 2} 164 L${80 - ww - 2} 140 L${80 - sw - 6} 154 L${80 - sw - 18} 152 Z`,
      fill: "var(--fig-mid)",
      stroke: "rgba(15, 11, 46, 0.22)",
      "stroke-width": "1.4"
    }));
  }
  return g;
}

/** Build outer layer bound to --fig-outer */
function buildOuterLayer(outerType, bp) {
  const g = svgEl("g", { class: "fig-part fig-outer-group", "data-part": "outer" });
  if (!outerType || outerType === "none") return g;
  const sw = bp.shoulderW + 3;
  const ww = bp.waistW + 6;
  const hemY = outerType === "sherwani" ? 216 : 172;

  if (outerType === "sherwani") {
    g.appendChild(svgEl("path", {
      d: `M${80 - sw} 76 L${80 + sw} 76 L${80 + sw + 20} 156 L${80 + sw + 8} 158 L${80 + ww + 4} ${hemY} L${80 - ww - 4} ${hemY} L${80 - sw - 8} 158 L${80 - sw - 20} 156 Z`,
      fill: "var(--fig-outer)",
      stroke: "rgba(15, 11, 46, 0.26)",
      "stroke-width": "1.5"
    }));
    // Mandarin collar & buttons
    g.appendChild(svgEl("rect", { x: 71, y: 71, width: 18, height: 7, rx: 2, fill: "var(--fig-accent, #E1AD01)" }));
    [94, 110, 126, 142].forEach((by) => {
      g.appendChild(svgEl("circle", { cx: 80, cy: by, r: 2.2, fill: "var(--fig-accent, #E1AD01)" }));
    });
  } else {
    // Open-front blazer / jacket framing inner layers
    g.appendChild(svgEl("path", {
      d: `M${80 - sw} 76 L72 76 L74 ${hemY} L${80 - ww} ${hemY} L${80 - sw - 5} 146 L${80 - sw - 18} 152 Z`,
      fill: "var(--fig-outer)",
      stroke: "rgba(15, 11, 46, 0.25)",
      "stroke-width": "1.4"
    }));
    g.appendChild(svgEl("path", {
      d: `M${80 + sw} 76 L88 76 L86 ${hemY} L${80 + ww} ${hemY} L${80 + sw + 5} 146 L${80 + sw + 18} 152 Z`,
      fill: "var(--fig-outer)",
      stroke: "rgba(15, 11, 46, 0.25)",
      "stroke-width": "1.4"
    }));
  }
  return g;
}

/** Build saree pallu or lehenga dupatta drape bound to --fig-accent */
function buildFestiveDrape(bottomType) {
  const g = svgEl("g", { class: "fig-part fig-drape-group", "data-part": "accent" });
  if (bottomType === "saree") {
    g.appendChild(svgEl("path", {
      d: "M54 76 C68 104, 86 132, 108 158 L98 178 C74 148, 56 120, 44 86 Z",
      fill: "var(--fig-accent, var(--fig-bottom))",
      opacity: "0.95"
    }));
  } else if (bottomType === "lehenga") {
    g.appendChild(svgEl("path", {
      d: "M52 78 C64 114, 96 132, 112 162 L104 176 C84 146, 56 126, 44 88 Z",
      fill: "var(--fig-accent, #1FC7B6)",
      opacity: "0.92"
    }));
  }
  return g;
}

/**
 * Create a reusable stylized inline SVG figure.
 * Outfit colors are controlled via CSS variables (--fig-top, --fig-mid, --fig-outer,
 * --fig-bottom, --fig-shoes, --fig-accent) on the SVG root element.
 */
export function createFigureSvg({
  id = "",
  skinTone = "#D99B78",
  hairStyle = "short-fade",
  hairColor = "#1C1726",
  bodyType = "athletic",
  top = "tee",
  midLayer = "none",
  outerLayer = "none",
  bottom = "jeans",
  footwear = "sneakers",
  colors = {}
} = {}) {
  const bp = BODY_PROPS[bodyType] || BODY_PROPS.athletic;
  const svg = svgEl("svg", {
    viewBox: "0 0 160 300",
    class: "intro-figure-svg",
    role: "img",
    "aria-label": `${top} with ${bottom} figure`
  });
  if (id) svg.id = id;

  // Bind CSS variables for animated recoloring
  svg.style.setProperty("--fig-top", colors.top || "#1FC7B6");
  svg.style.setProperty("--fig-mid", colors.mid || "#7C4DFF");
  svg.style.setProperty("--fig-outer", colors.outer || "#0F0B2E");
  svg.style.setProperty("--fig-bottom", colors.bottom || "#2B3263");
  svg.style.setProperty("--fig-shoes", colors.shoes || "#F5F4FA");
  svg.style.setProperty("--fig-accent", colors.accent || "#E1AD01");

  // Ground shadow
  svg.appendChild(svgEl("ellipse", { cx: 80, cy: 286, rx: 40, ry: 7, fill: "rgba(0,0,0,0.35)" }));

  // Hair back (behind head for long hair)
  const hairEl = buildHair(hairStyle, hairColor);
  svg.appendChild(hairEl);

  // Head & Neck
  svg.appendChild(svgEl("rect", { x: 73, y: 60, width: 14, height: 18, rx: 6, fill: skinTone }));
  svg.appendChild(svgEl("circle", { cx: 80, cy: 44, r: 19, fill: skinTone }));

  // Re-layer short/front hair accents over forehead
  if (hairStyle !== "long-waves" && hairStyle !== "bob" && hairStyle !== "braid") {
    svg.appendChild(buildHair(hairStyle, hairColor));
  } else {
    svg.appendChild(svgEl("path", {
      d: "M61 40 C65 25, 95 25, 99 40 C91 31, 69 31, 61 40 Z",
      fill: hairColor || "#1E1926"
    }));
  }

  // Arms & hands (visible skin below short sleeves / cuffs)
  svg.appendChild(svgEl("rect", { x: 80 - bp.shoulderW - 14, y: 108, width: 10, height: 48, rx: 5, transform: `rotate(10 ${80 - bp.shoulderW - 9} 108)`, fill: skinTone }));
  svg.appendChild(svgEl("rect", { x: 80 + bp.shoulderW + 4, y: 108, width: 10, height: 48, rx: 5, transform: `rotate(-10 ${80 + bp.shoulderW + 9} 108)`, fill: skinTone }));

  // Midriff hint for lehenga choli
  if (bottom === "lehenga" && top === "choli") {
    svg.appendChild(svgEl("rect", { x: 80 - bp.waistW + 2, y: 136, width: (bp.waistW - 2) * 2, height: 24, fill: skinTone }));
  }

  // Footwear + Bottom + Top + Mid + Outer + Drape
  svg.appendChild(buildFootwear(footwear, bp));
  svg.appendChild(buildBottom(bottom, bp, bottom === "lehenga" ? 156 : 160));
  svg.appendChild(buildTop(top, bp));
  svg.appendChild(buildMidLayer(midLayer, bp));
  svg.appendChild(buildOuterLayer(outerLayer, bp));
  svg.appendChild(buildFestiveDrape(bottom));

  return svg;
}

/**
 * Diverse 8-figure cast covering men & women, varied skin tones, hair, body types,
 * and all 8 requested outfits (tee+jeans, blazer+trousers, polo+chinos, hoodie,
 * saree, lehenga choli, kurta, sherwani).
 */
export const CAST_PRESETS = [
  {
    id: "cast-tee-jeans",
    name: "Tee + Jeans Man",
    skinTone: "#8D5524",
    hairStyle: "curly-afro",
    hairColor: "#14101A",
    bodyType: "athletic",
    top: "tee",
    midLayer: "none",
    outerLayer: "none",
    bottom: "jeans",
    footwear: "sneakers",
    colors: { top: "#1FC7B6", bottom: "#21325E", shoes: "#F5F4FA" }
  },
  {
    id: "cast-blazer-trousers",
    name: "Blazer + Trousers Woman",
    skinTone: "#F1C27D",
    hairStyle: "bob",
    hairColor: "#3D2314",
    bodyType: "slim",
    top: "blouse",
    midLayer: "none",
    outerLayer: "blazer",
    bottom: "trousers",
    footwear: "heels",
    colors: { top: "#F5F4FA", outer: "#FF3D81", bottom: "#1E1B3A", shoes: "#E1AD01" }
  },
  {
    id: "cast-polo-chinos",
    name: "Polo + Chinos Man",
    skinTone: "#C68642",
    hairStyle: "quiff",
    hairColor: "#1C1622",
    bodyType: "broad",
    top: "polo",
    midLayer: "none",
    outerLayer: "none",
    bottom: "chinos",
    footwear: "loafers",
    colors: { top: "#7C4DFF", bottom: "#E1AD01", shoes: "#3B281E" }
  },
  {
    id: "cast-hoodie",
    name: "Hoodie Streetwear Woman",
    skinTone: "#E0AC69",
    hairStyle: "bun",
    hairColor: "#1A1423",
    bodyType: "petite",
    top: "hoodie",
    midLayer: "none",
    outerLayer: "none",
    bottom: "jeans",
    footwear: "sneakers",
    colors: { top: "#FF6F59", bottom: "#1B223C", shoes: "#1FC7B6" }
  },
  {
    id: "cast-saree",
    name: "Saree Woman",
    skinTone: "#B6784E",
    hairStyle: "long-waves",
    hairColor: "#17111D",
    bodyType: "curvy",
    top: "choli",
    midLayer: "none",
    outerLayer: "none",
    bottom: "saree",
    footwear: "heels",
    colors: { top: "#E1AD01", bottom: "#FF3D81", accent: "#7C4DFF", shoes: "#E1AD01" }
  },
  {
    id: "cast-lehenga",
    name: "Lehenga Choli Woman",
    skinTone: "#F3CE9B",
    hairStyle: "braid",
    hairColor: "#241914",
    bodyType: "slim",
    top: "choli",
    midLayer: "none",
    outerLayer: "none",
    bottom: "lehenga",
    footwear: "juttis",
    colors: { top: "#2ECC71", bottom: "#7C4DFF", accent: "#E1AD01", shoes: "#E1AD01" }
  },
  {
    id: "cast-kurta",
    name: "Kurta Man",
    skinTone: "#A56943",
    hairStyle: "side-part",
    hairColor: "#19141F",
    bodyType: "athletic",
    top: "kurta",
    midLayer: "none",
    outerLayer: "none",
    bottom: "dhoti-pyjama",
    footwear: "juttis",
    colors: { top: "#1FC7B6", bottom: "#F5EFE6", shoes: "#B6784E" }
  },
  {
    id: "cast-sherwani",
    name: "Sherwani Man",
    skinTone: "#7A4829",
    hairStyle: "short-fade",
    hairColor: "#120E18",
    bodyType: "broad",
    top: "kurta",
    midLayer: "none",
    outerLayer: "sherwani",
    bottom: "dhoti-pyjama",
    footwear: "juttis",
    colors: { top: "#F5EFE6", outer: "#FF6F59", bottom: "#F5EFE6", accent: "#E1AD01", shoes: "#E1AD01" }
  }
];
