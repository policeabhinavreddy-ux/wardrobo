/**
 * ColorMatch — HSL & CIE LAB Color Theory Matching Engine
 * Pure client-side ES module with zero external APIs.
 */

/** Supported wardrobe modes and their 5 garments */
export const GARMENTS_BY_MODE = {
  men: [
    { id: "shirt", label: "Shirt", role: "primary" },
    { id: "trousers", label: "Trousers", role: "primary" },
    { id: "shoes", label: "Shoes", role: "accessory" },
    { id: "belt", label: "Belt", role: "accessory" },
    { id: "watch", label: "Watch", role: "accessory" }
  ],
  women: [
    { id: "top", label: "Top", role: "primary" },
    { id: "bottoms", label: "Bottoms", role: "primary" },
    { id: "footwear", label: "Footwear", role: "accessory" },
    { id: "dupatta/scarf", label: "Dupatta / Scarf", role: "accent" },
    { id: "bag", label: "Bag", role: "accessory" }
  ]
};

/** Supported occasion filters */
export const OCCASIONS = ["Casual", "Office", "Party", "Wedding/Festival"];

/**
 * Convert a 6-digit hex color string into RGB ({ r, g, b } 0-255).
 */
export function hexToRgb(hex) {
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3
    ? clean.split("").map((ch) => ch + ch).join("")
    : clean;
  return {
    r: parseInt(full.slice(0, 2), 16) || 0,
    g: parseInt(full.slice(2, 4), 16) || 0,
    b: parseInt(full.slice(4, 6), 16) || 0
  };
}

/**
 * Convert RGB (0-255) to 6-digit uppercase hex string.
 */
export function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

/**
 * Convert RGB (0-255) to HSL ({ h: 0-360, s: 0-100, l: 0-100 }).
 */
export function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    if (max === rn) {
      h = ((gn - bn) / delta) + (gn < bn ? 6 : 0);
    } else if (max === gn) {
      h = ((bn - rn) / delta) + 2;
    } else {
      h = ((rn - gn) / delta) + 4;
    }
    h *= 60;
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

/**
 * Convert a 6-digit hex color string into HSL ({ h: 0-360, s: 0-100, l: 0-100 }).
 */
export function hexToHsl(hex) {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHsl(r, g, b);
}

/**
 * Convert RGB (0-255) to CIE LAB (D65 illuminant) for perceptual Delta E matching.
 */
export function rgbToLab(r, g, b) {
  const linearize = (v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };

  const rl = linearize(r);
  const gl = linearize(g);
  const bl = linearize(b);

  // sRGB -> XYZ (D65)
  const x = (rl * 0.4124564 + gl * 0.3575761 + bl * 0.1804375) / 0.95047;
  const y = (rl * 0.2126729 + gl * 0.7151522 + bl * 0.0721750) / 1.00000;
  const z = (rl * 0.0193339 + gl * 0.1191920 + bl * 0.9503041) / 1.08883;

  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : (7.787 * t) + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  return {
    L: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz)
  };
}

/**
 * CIE76 Delta E distance between two LAB colors.
 */
export function deltaE(lab1, lab2) {
  const dL = lab1.L - lab2.L;
  const da = lab1.a - lab2.a;
  const db = lab1.b - lab2.b;
  return Math.sqrt(dL * dL + da * da + db * db);
}

/**
 * Core 18-color interactive picker palette.
 */
const RAW_COLORS = [
  {
    id: "navy",
    name: "Navy",
    hex: "#1B365D",
    isNeutral: false,
    accessoryFriendly: true,
    occasions: { Casual: 0.95, Office: 1.0, Party: 0.9, "Wedding/Festival": 0.82 }
  },
  {
    id: "beige",
    name: "Beige",
    hex: "#D8C6A8",
    isNeutral: true,
    accessoryFriendly: true,
    occasions: { Casual: 0.95, Office: 0.95, Party: 0.75, "Wedding/Festival": 0.86 }
  },
  {
    id: "olive",
    name: "Olive",
    hex: "#556B2F",
    isNeutral: false,
    accessoryFriendly: false,
    occasions: { Casual: 0.98, Office: 0.82, Party: 0.72, "Wedding/Festival": 0.72 }
  },
  {
    id: "maroon",
    name: "Maroon",
    hex: "#7A1F2B",
    isNeutral: false,
    accessoryFriendly: true,
    occasions: { Casual: 0.78, Office: 0.75, Party: 0.96, "Wedding/Festival": 1.0 }
  },
  {
    id: "black",
    name: "Black",
    hex: "#1C1E24",
    isNeutral: true,
    accessoryFriendly: true,
    occasions: { Casual: 0.9, Office: 0.95, Party: 1.0, "Wedding/Festival": 0.65 }
  },
  {
    id: "white",
    name: "White",
    hex: "#F6F7F9",
    isNeutral: true,
    accessoryFriendly: false,
    occasions: { Casual: 0.96, Office: 1.0, Party: 0.84, "Wedding/Festival": 0.78 }
  },
  {
    id: "grey",
    name: "Grey",
    hex: "#8B939C",
    isNeutral: true,
    accessoryFriendly: true,
    occasions: { Casual: 0.92, Office: 0.96, Party: 0.78, "Wedding/Festival": 0.55 }
  },
  {
    id: "mustard",
    name: "Mustard",
    hex: "#D4A017",
    isNeutral: false,
    accessoryFriendly: false,
    occasions: { Casual: 0.84, Office: 0.38, Party: 0.82, "Wedding/Festival": 0.99 }
  },
  {
    id: "teal",
    name: "Teal",
    hex: "#0D7377",
    isNeutral: false,
    accessoryFriendly: true,
    occasions: { Casual: 0.88, Office: 0.76, Party: 0.95, "Wedding/Festival": 0.97 }
  },
  {
    id: "pink",
    name: "Pink",
    hex: "#E88DA5",
    isNeutral: false,
    accessoryFriendly: false,
    occasions: { Casual: 0.85, Office: 0.48, Party: 0.88, "Wedding/Festival": 0.98 }
  },
  {
    id: "charcoal",
    name: "Charcoal",
    hex: "#363B45",
    isNeutral: true,
    accessoryFriendly: true,
    occasions: { Casual: 0.88, Office: 1.0, Party: 0.92, "Wedding/Festival": 0.62 }
  },
  {
    id: "cream",
    name: "Cream",
    hex: "#F1E8D6",
    isNeutral: true,
    accessoryFriendly: true,
    occasions: { Casual: 0.92, Office: 0.94, Party: 0.86, "Wedding/Festival": 0.98 }
  },
  {
    id: "sky-blue",
    name: "Sky Blue",
    hex: "#7FB3D5",
    isNeutral: false,
    accessoryFriendly: false,
    occasions: { Casual: 0.96, Office: 0.92, Party: 0.72, "Wedding/Festival": 0.74 }
  },
  {
    id: "rust",
    name: "Rust",
    hex: "#B34A26",
    isNeutral: false,
    accessoryFriendly: true,
    occasions: { Casual: 0.86, Office: 0.45, Party: 0.84, "Wedding/Festival": 0.94 }
  },
  {
    id: "emerald",
    name: "Emerald",
    hex: "#196F4B",
    isNeutral: false,
    accessoryFriendly: true,
    occasions: { Casual: 0.76, Office: 0.66, Party: 0.94, "Wedding/Festival": 0.99 }
  },
  {
    id: "lavender",
    name: "Lavender",
    hex: "#B59AD6",
    isNeutral: false,
    accessoryFriendly: false,
    occasions: { Casual: 0.84, Office: 0.56, Party: 0.86, "Wedding/Festival": 0.92 }
  },
  {
    id: "tan",
    name: "Tan",
    hex: "#A66E38",
    isNeutral: true,
    accessoryFriendly: true,
    occasions: { Casual: 0.94, Office: 0.9, Party: 0.82, "Wedding/Festival": 0.88 }
  },
  {
    id: "coral",
    name: "Coral",
    hex: "#E66B5B",
    isNeutral: false,
    accessoryFriendly: false,
    occasions: { Casual: 0.82, Office: 0.34, Party: 0.88, "Wedding/Festival": 0.96 }
  }
];

export const COLOR_PALETTE = RAW_COLORS.map((c) => {
  const rgb = hexToRgb(c.hex);
  return {
    ...c,
    hsl: rgbToHsl(rgb.r, rgb.g, rgb.b),
    lab: rgbToLab(rgb.r, rgb.g, rgb.b)
  };
});

export const COLOR_MAP = Object.fromEntries(COLOR_PALETTE.map((c) => [c.id, c]));

/**
 * Extended ~40 named clothing color catalog for Camera RGB -> LAB Delta E detection
 * and wardrobe classification. Each maps to a `closestPaletteId` for matching.
 */
const RAW_EXTENDED_COLORS = [
  ...RAW_COLORS.map((c) => ({ id: c.id, name: c.name, hex: c.hex, isNeutral: c.isNeutral, paletteId: c.id })),
  { id: "ivory", name: "Ivory", hex: "#FAF5E8", isNeutral: true, paletteId: "cream" },
  { id: "off-white", name: "Off-White", hex: "#EDEAE0", isNeutral: true, paletteId: "white" },
  { id: "silver", name: "Silver Grey", hex: "#C2C7CE", isNeutral: true, paletteId: "grey" },
  { id: "slate", name: "Slate", hex: "#5A6573", isNeutral: true, paletteId: "charcoal" },
  { id: "taupe", name: "Taupe", hex: "#8B7D70", isNeutral: true, paletteId: "beige" },
  { id: "khaki", name: "Khaki", hex: "#C3B091", isNeutral: true, paletteId: "beige" },
  { id: "camel", name: "Camel", hex: "#C19A6B", isNeutral: true, paletteId: "tan" },
  { id: "chocolate", name: "Chocolate Brown", hex: "#4E3224", isNeutral: true, paletteId: "tan" },
  { id: "espresso", name: "Espresso", hex: "#38241B", isNeutral: true, paletteId: "black" },
  { id: "denim-blue", name: "Denim Blue", hex: "#3B5978", isNeutral: false, paletteId: "navy" },
  { id: "cobalt", name: "Cobalt Blue", hex: "#214FA3", isNeutral: false, paletteId: "navy" },
  { id: "powder-blue", name: "Powder Blue", hex: "#A8CBE0", isNeutral: false, paletteId: "sky-blue" },
  { id: "mint", name: "Mint", hex: "#98D4BB", isNeutral: false, paletteId: "teal" },
  { id: "sage", name: "Sage Green", hex: "#8FA382", isNeutral: false, paletteId: "olive" },
  { id: "forest", name: "Forest Green", hex: "#234F32", isNeutral: false, paletteId: "emerald" },
  { id: "burgundy", name: "Burgundy", hex: "#6B1D2F", isNeutral: false, paletteId: "maroon" },
  { id: "wine", name: "Wine", hex: "#5E2130", isNeutral: false, paletteId: "maroon" },
  { id: "crimson", name: "Crimson Red", hex: "#B01E28", isNeutral: false, paletteId: "maroon" },
  { id: "terracotta", name: "Terracotta", hex: "#C45D3E", isNeutral: false, paletteId: "rust" },
  { id: "burnt-orange", name: "Burnt Orange", hex: "#CC5500", isNeutral: false, paletteId: "rust" },
  { id: "ochre", name: "Ochre Gold", hex: "#CC8E24", isNeutral: false, paletteId: "mustard" },
  { id: "peach", name: "Peach", hex: "#F4B393", isNeutral: false, paletteId: "coral" },
  { id: "blush", name: "Blush Pink", hex: "#F2C6CE", isNeutral: false, paletteId: "pink" },
  { id: "magenta", name: "Magenta / Rani", hex: "#C12869", isNeutral: false, paletteId: "pink" },
  { id: "plum", name: "Plum", hex: "#673147", isNeutral: false, paletteId: "maroon" },
  { id: "lilac", name: "Lilac", hex: "#C8B1E4", isNeutral: false, paletteId: "lavender" },
  { id: "turquoise", name: "Turquoise", hex: "#20A4A8", isNeutral: false, paletteId: "teal" }
];

export const NAMED_CLOTHING_COLORS = RAW_EXTENDED_COLORS.map((c) => {
  const rgb = hexToRgb(c.hex);
  return {
    ...c,
    hsl: rgbToHsl(rgb.r, rgb.g, rgb.b),
    lab: rgbToLab(rgb.r, rgb.g, rgb.b)
  };
});

/**
 * Find the closest named color from ~45 clothing colors using CIE LAB Delta E distance.
 */
export function findNearestNamedColor(r, g, b) {
  const sampleLab = rgbToLab(r, g, b);
  let best = NAMED_CLOTHING_COLORS[0];
  let bestDist = Infinity;

  for (const cand of NAMED_CLOTHING_COLORS) {
    const dist = deltaE(sampleLab, cand.lab);
    if (dist < bestDist) {
      bestDist = dist;
      best = cand;
    }
  }

  let confidenceNote = "Strong color match under even lighting.";
  if (bestDist > 22) {
    confidenceNote = "Approximate match — lighting or fabric texture may shift the shade.";
  } else if (bestDist > 12) {
    confidenceNote = "Good match — use the color adjuster below if the shade looks slightly off.";
  }

  return {
    color: best,
    deltaE: Number(bestDist.toFixed(1)),
    confidenceNote
  };
}

/**
 * Map any hex string to the closest core `COLOR_PALETTE` entry for matching.
 */
export function getClosestPaletteColor(hex) {
  const { r, g, b } = hexToRgb(hex);
  const nearest = findNearestNamedColor(r, g, b);
  return COLOR_MAP[nearest.color.paletteId] || COLOR_PALETTE[0];
}

/** Shortest angular distance between two HSL hues (0 to 180 degrees). */
export function getHueDistance(h1, h2) {
  const diff = Math.abs(h1 - h2) % 360;
  return diff > 180 ? 360 - diff : diff;
}

/** Describe lightness in plain English based on HSL L value. */
export function getLightnessWord(hsl) {
  if (hsl.l <= 30) return "dark";
  if (hsl.l >= 72) return "light";
  return "medium";
}

/**
 * Classify the HSL color relationship between two colors.
 * @returns {"neutral" | "neutral-anchor" | "complementary" | "analogous" | "monochromatic" | "accent"}
 */
export function classifyRelation(anchor, candidate) {
  if (candidate.isNeutral || candidate.hsl.s <= 16) {
    return "neutral";
  }
  if (anchor.isNeutral || anchor.hsl.s <= 16) {
    return "neutral-anchor";
  }
  const hueDist = getHueDistance(anchor.hsl.h, candidate.hsl.h);
  if (hueDist >= 135) return "complementary";
  if (hueDist >= 18 && hueDist <= 65) return "analogous";
  if (hueDist < 18) return "monochromatic";
  return "accent";
}

/**
 * Score how well two colors pair together in HSL space for a given occasion and garment role.
 */
export function scoreColorPair(anchor, candidate, occasion, targetRole, preferredStrategy, indianWear = false) {
  const occAnchor = anchor.occasions[occasion] || 0.7;
  const occCand = candidate.occasions[occasion] || 0.7;
  const relation = classifyRelation(anchor, candidate);

  const lightDiff = Math.abs(anchor.hsl.l - candidate.hsl.l);
  const contrastScore = lightDiff >= 25 ? 1.0 : lightDiff >= 12 ? 0.85 : 0.65;

  let harmonyScore = 0.75;
  if (preferredStrategy === "neutral") {
    if (relation === "neutral") harmonyScore = 0.98;
    else if (relation === "monochromatic") harmonyScore = 0.84;
    else harmonyScore = 0.52;
  } else if (preferredStrategy === "analogous") {
    if (relation === "analogous") harmonyScore = 0.98;
    else if (relation === "neutral" || relation === "neutral-anchor") {
      harmonyScore = targetRole === "accessory" ? 0.95 : 0.82;
    } else if (relation === "monochromatic") harmonyScore = 0.86;
    else harmonyScore = 0.5;
  } else if (preferredStrategy === "complementary") {
    if (relation === "complementary") harmonyScore = 0.98;
    else if (relation === "neutral-anchor") harmonyScore = 0.92;
    else if (relation === "neutral") {
      harmonyScore = targetRole === "accessory" ? 0.94 : 0.78;
    } else if (relation === "accent") harmonyScore = 0.8;
    else harmonyScore = 0.56;
  }

  let roleBonus = 1.0;
  if (targetRole === "accessory") {
    roleBonus = candidate.accessoryFriendly ? 1.04 : 0.68;
  }

  // Indian wear favors rich festive jewel/warm hues (maroon, mustard, emerald, teal, pink, cream)
  let festiveBoost = 0;
  if (indianWear && !candidate.isNeutral && (candidate.occasions["Wedding/Festival"] || 0) >= 0.9) {
    festiveBoost = 0.05;
  }
  if (indianWear && (candidate.id === "cream" || candidate.id === "beige" || candidate.id === "tan")) {
    festiveBoost += 0.03;
  }

  if (anchor.id === candidate.id && targetRole === "primary") {
    harmonyScore *= (anchor.id === "black" || anchor.id === "navy") ? 0.85 : 0.55;
  }

  const occFactor = (occAnchor * 0.38) + (occCand * 0.62);
  const raw = ((harmonyScore * 0.52 + contrastScore * 0.18 + occFactor * 0.30) + festiveBoost) * roleBonus;

  return Math.max(25, Math.min(99, Math.round(raw * 100)));
}

/**
 * Generate a plain-English one-line explanation for a suggested garment color.
 */
export function buildExplanation(anchor, candidate, occasion, garmentLabel, indianWear = false) {
  const relation = classifyRelation(anchor, candidate);
  const anchorLower = anchor.name.toLowerCase();
  const anchorTone = getLightnessWord(anchor.hsl);
  const candTone = getLightnessWord(candidate.hsl);
  const occLower = occasion.toLowerCase();
  const candOcc = candidate.occasions[occasion] || 0.7;

  if (candOcc < 0.45 && !indianWear) {
    return `${candidate.name} is a bold shade that can feel loud for ${occLower} wear.`;
  }

  if (relation === "neutral") {
    if (anchorTone === "dark" && candTone === "light") {
      return `${candidate.name} is a neutral that balances the dark ${anchorLower} shade.`;
    }
    if (anchorTone === "light" && candTone === "dark") {
      return `${candidate.name} is a deep neutral that grounds the light ${anchorLower} tone.`;
    }
    if (anchor.isNeutral) {
      return `${candidate.name} keeps the ${anchorLower} base clean and easy to wear for ${occLower} settings.`;
    }
    return `${candidate.name} is a versatile neutral that lets ${anchorLower} stand out naturally.`;
  }

  if (relation === "neutral-anchor") {
    const context = indianWear ? "festive Indian wear" : `${occLower}-ready`;
    return `${candidate.name} adds ${context} color while staying balanced against neutral ${anchorLower}.`;
  }

  if (relation === "complementary") {
    return `${candidate.name} sits opposite ${anchorLower} on the HSL wheel for vibrant contrast.`;
  }

  if (relation === "analogous") {
    return `${candidate.name} sits next to ${anchorLower} on the HSL wheel for smooth harmony.`;
  }

  if (relation === "monochromatic") {
    return `${candidate.name} shares ${anchorLower}'s hue with a ${candTone}er value for tonal depth.`;
  }

  return `${candidate.name} brings a lively accent to ${anchorLower} for ${occLower} outfits (${garmentLabel.toLowerCase()}).`;
}

/** Map numeric percentage to a short compatibility label. */
export function getScoreLabel(score) {
  if (score >= 85) return "Great";
  if (score >= 70) return "Good";
  if (score >= 50) return "Okay";
  return "Avoid";
}

function pickCandidate({
  anchor,
  occasion,
  role,
  strategy,
  usedCounts,
  variationOffset = 0,
  preferredShoesColor = null,
  indianWear = false
}) {
  const scored = COLOR_PALETTE.map((cand) => {
    let score = scoreColorPair(anchor, cand, occasion, role, strategy, indianWear);

    if (preferredShoesColor && cand.id === preferredShoesColor && role === "accessory") {
      score += 6;
    }

    const seen = usedCounts[cand.id] || 0;
    if (seen > 0 && role === "primary") {
      score -= seen * 18;
    } else if (seen > 1) {
      score -= seen * 10;
    }

    return { color: cand, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const idx = Math.min(variationOffset, scored.length - 1);
  return scored[idx];
}

/**
 * Build 3 distinct outfit combinations for the user's current selection.
 */
export function getOutfitCombinations(opts) {
  const mode = opts.mode === "women" ? "women" : "men";
  const garments = GARMENTS_BY_MODE[mode];
  const indianWear = Boolean(opts.indianWear);
  const effectiveOccasion = OCCASIONS.includes(opts.occasion) ? opts.occasion : "Casual";
  const scoringOccasion = indianWear && effectiveOccasion === "Casual"
    ? "Wedding/Festival"
    : effectiveOccasion;
  const anchorColor = COLOR_MAP[opts.anchorColorId] || COLOR_PALETTE[0];
  const anchorGarment = opts.anchorGarment || garments[0].id;

  const strategies = [
    {
      id: "neutral",
      title: indianWear
        ? "Classic Festive Neutrals"
        : effectiveOccasion === "Office"
          ? "Refined Neutral Classic"
          : "Balanced Neutral Pairing",
      subtitle: "Neutral HSL grounding"
    },
    {
      id: "analogous",
      title: (effectiveOccasion === "Wedding/Festival" || indianWear)
        ? "Festive Analogous Flow"
        : "Analogous Color Harmony",
      subtitle: "Adjacent HSL hues (18°–65°)"
    },
    {
      id: "complementary",
      title: effectiveOccasion === "Party"
        ? "Bold Contrast Statement"
        : "Complementary HSL Contrast",
      subtitle: "Opposite HSL wheel contrast"
    }
  ];

  const seenSignatures = {};

  return strategies.map((strat, stratIndex) => {
    const usedCounts = { [anchorColor.id]: 1 };
    const outfitColors = { [anchorGarment]: anchorColor.id };
    const pairScores = [];
    const items = [];
    let footwearColorId = null;

    const anchorOccScore = anchorColor.occasions[scoringOccasion] || 0.7;
    const anchorNote = anchorOccScore < 0.45 && !indianWear
      ? `${anchorColor.name} is quite bright for ${effectiveOccasion.toLowerCase()}; pair with calm neutrals.`
      : `Your selected base color (${anchorColor.hsl.h}° hue, ${anchorColor.hsl.l}% lightness).`;

    const otherGarments = garments.filter((g) => g.id !== anchorGarment);
    const orderedOther = [
      ...otherGarments.filter((g) => g.role !== "accessory"),
      ...otherGarments.filter((g) => g.role === "accessory")
    ];

    const chosenMap = {};
    orderedOther.forEach((g, idx) => {
      const slotStrategy = (g.role === "accessory" && strat.id !== "neutral") ? "neutral" : strat.id;

      let candidateResult = pickCandidate({
        anchor: anchorColor,
        occasion: scoringOccasion,
        role: g.role,
        strategy: slotStrategy,
        usedCounts,
        variationOffset: 0,
        preferredShoesColor: (g.id === "belt" || g.id === "bag") ? footwearColorId : null,
        indianWear
      });

      if (idx === 0 && g.role !== "accessory") {
        const testSig = strat.id === "neutral" ? null : candidateResult.color.id;
        if (testSig && seenSignatures["lead:" + testSig]) {
          candidateResult = pickCandidate({
            anchor: anchorColor,
            occasion: scoringOccasion,
            role: g.role,
            strategy: slotStrategy,
            usedCounts,
            variationOffset: 1,
            preferredShoesColor: null,
            indianWear
          });
        }
        seenSignatures["lead:" + candidateResult.color.id] = true;
      }

      if (g.id === "shoes" || g.id === "footwear") {
        footwearColorId = candidateResult.color.id;
      }

      usedCounts[candidateResult.color.id] = (usedCounts[candidateResult.color.id] || 0) + 1;
      outfitColors[g.id] = candidateResult.color.id;
      pairScores.push(candidateResult.score);

      chosenMap[g.id] = {
        garmentId: g.id,
        garmentLabel: g.label,
        color: candidateResult.color,
        relation: classifyRelation(anchorColor, candidateResult.color),
        isAnchor: false,
        explanation: buildExplanation(anchorColor, candidateResult.color, effectiveOccasion, g.label, indianWear)
      };
    });

    garments.forEach((g) => {
      if (g.id === anchorGarment) {
        items.push({
          garmentId: g.id,
          garmentLabel: g.label,
          color: anchorColor,
          relation: "anchor",
          isAnchor: true,
          explanation: anchorNote
        });
      } else {
        items.push(chosenMap[g.id]);
      }
    });

    const avgPairScore = pairScores.reduce((sum, s) => sum + s, 0) / pairScores.length;
    const occPenalty = anchorOccScore < 0.45 && !indianWear ? -18 : anchorOccScore < 0.6 && !indianWear ? -8 : 0;
    const comboScore = Math.max(30, Math.min(98, Math.round(avgPairScore + occPenalty - stratIndex * 2)));

    return {
      index: stratIndex,
      strategyId: strat.id,
      title: strat.title,
      subtitle: strat.subtitle,
      score: comboScore,
      label: getScoreLabel(comboScore),
      colors: outfitColors,
      items
    };
  });
}
