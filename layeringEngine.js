/**
 * ColorMatch — 3-Layer Outfit Engine (Phase 2)
 * Implements the 3-layer rule, 6 plain-English layering checks, seasonal suggestions,
 * cross-layer color harmony scoring, and preset formulas for Men and Women.
 */

import { COLOR_MAP, COLOR_PALETTE, classifyRelation, getHueDistance, getScoreLabel } from "./colorEngine.js";
import { getClothingByGender, classifyClothingType } from "./clothingData.js";

/** Thickness (1 = thin/fitted, 5 = heavy/bulky) and roominess metadata per garment ID */
const GARMENT_PHYSICAL_PROPS = {
  // Base tops
  "t-shirt": { thickness: 1, fit: "fitted", outerRoom: 0 },
  "polo": { thickness: 1.5, fit: "fitted", outerRoom: 0 },
  "henley": { thickness: 1.5, fit: "fitted", outerRoom: 0 },
  "casual-shirt": { thickness: 1.5, fit: "tailored", outerRoom: 0 },
  "dress-shirt": { thickness: 1, fit: "fitted", outerRoom: 0 },
  "flannel-shirt": { thickness: 2.5, fit: "relaxed", outerRoom: 0 },
  "tank-sleeveless": { thickness: 1, fit: "fitted", outerRoom: 0, undershirtRisk: true },
  "kurta": { thickness: 1.5, fit: "relaxed", outerRoom: 0 },
  "short-kurta": { thickness: 1.5, fit: "relaxed", outerRoom: 0 },
  "blouse": { thickness: 1, fit: "fitted", outerRoom: 0 },
  "women-shirt": { thickness: 1.5, fit: "tailored", outerRoom: 0 },
  "crop-top": { thickness: 1, fit: "fitted", outerRoom: 0, undershirtRisk: true },
  "camisole": { thickness: 1, fit: "fitted", outerRoom: 0, undershirtRisk: true },
  "tank": { thickness: 1, fit: "fitted", outerRoom: 0, undershirtRisk: true },
  "tunic": { thickness: 1.5, fit: "relaxed", outerRoom: 0 },
  "kurti-kurta": { thickness: 1.5, fit: "relaxed", outerRoom: 0 },
  "bodysuit": { thickness: 1, fit: "fitted", outerRoom: 0 },

  // Mid layers
  "pullover-sweater": { thickness: 3.5, fit: "relaxed", outerRoom: 0 },
  "sweater": { thickness: 3.5, fit: "relaxed", outerRoom: 0 },
  "cardigan": { thickness: 2.5, fit: "tailored", outerRoom: 0 },
  "sweatshirt": { thickness: 4, fit: "bulky", outerRoom: 0 },
  "hoodie": { thickness: 4.5, fit: "bulky", outerRoom: 0 },
  "vest-waistcoat": { thickness: 2, fit: "fitted", outerRoom: 0 },
  "vest": { thickness: 2, fit: "fitted", outerRoom: 0 },
  "nehru-jacket": { thickness: 2.5, fit: "tailored", outerRoom: 0 },
  "shrug": { thickness: 2, fit: "relaxed", outerRoom: 0 },
  "dupatta-stole": { thickness: 1.5, fit: "draped", outerRoom: 0 },

  // Outer layers (outerRoom = max mid thickness it comfortably accommodates)
  "blazer": { thickness: 3, fit: "tailored", outerRoom: 3.5 },
  "suit-jacket": { thickness: 3, fit: "tight-tailored", outerRoom: 2.2 },
  "denim-jacket": { thickness: 3.5, fit: "structured", outerRoom: 3.5 },
  "bomber": { thickness: 3.5, fit: "relaxed", outerRoom: 4.5 },
  "leather-jacket": { thickness: 3.5, fit: "fitted", outerRoom: 2.6 },
  "shacket-overshirt": { thickness: 3, fit: "relaxed", outerRoom: 3.0 },
  "windbreaker": { thickness: 2.5, fit: "relaxed", outerRoom: 4.5 },
  "puffer": { thickness: 5, fit: "roomy", outerRoom: 5.0 },
  "trench-overcoat": { thickness: 4.5, fit: "roomy", outerRoom: 5.0 },
  "trench-long-coat": { thickness: 4.5, fit: "roomy", outerRoom: 5.0 },
  "bandhgala": { thickness: 3.5, fit: "tight-tailored", outerRoom: 2.0 },
  "sherwani": { thickness: 4, fit: "tailored", outerRoom: 2.5 },
  "ethnic-jacket": { thickness: 2.5, fit: "tailored", outerRoom: 2.5 }
};

export const SEASON_GUIDANCE = {
  summer: {
    id: "summer",
    label: "Summer",
    recommendedLayers: 1,
    summary: "Summer rule: Stick to 1 breathable base layer only (no mid or outer layer needed)."
  },
  mild: {
    id: "mild",
    label: "Mild (Spring/Autumn)",
    recommendedLayers: 2,
    summary: "Mild weather rule: Wear a base layer plus one light mid or outer layer."
  },
  winter: {
    id: "winter",
    label: "Winter",
    recommendedLayers: 3,
    summary: "Winter rule: Stack all 3 layers (base + insulating mid + outer coat) plus scarf/hat."
  }
};

/** 6 Preset formulas (3 Men, 3 Women) */
export const LAYER_PRESETS = {
  men: [
    {
      id: "men-smart-office",
      name: "Dress shirt + Cardigan + Unstructured blazer",
      season: "winter",
      base: { typeId: "dress-shirt", colorId: "white" },
      mid: { typeId: "cardigan", colorId: "grey" },
      outer: { typeId: "blazer", colorId: "navy" },
      bottom: { colorId: "charcoal" },
      accessory: { enabled: false, name: "Scarf", colorId: "beige" }
    },
    {
      id: "men-weekend-smart",
      name: "Polo + Pullover + Jacket",
      season: "mild",
      base: { typeId: "polo", colorId: "sky-blue" },
      mid: { typeId: "pullover-sweater", colorId: "navy" },
      outer: { typeId: "bomber", colorId: "olive" },
      bottom: { colorId: "beige" },
      accessory: { enabled: false, name: "Scarf", colorId: "grey" }
    },
    {
      id: "men-casual-denim",
      name: "Tee + Overshirt + Denim jacket",
      season: "mild",
      base: { typeId: "t-shirt", colorId: "white" },
      mid: { typeId: "shacket-overshirt", colorId: "olive" },
      outer: { typeId: "denim-jacket", colorId: "navy" },
      bottom: { colorId: "black" },
      accessory: { enabled: false, name: "Scarf", colorId: "tan" }
    }
  ],
  women: [
    {
      id: "women-tailored-chic",
      name: "Camisole + Blouse + Blazer",
      season: "mild",
      base: { typeId: "camisole", colorId: "cream" },
      mid: { typeId: "blouse", colorId: "pink" },
      outer: { typeId: "blazer", colorId: "charcoal" },
      bottom: { colorId: "black" },
      accessory: { enabled: false, name: "Scarf", colorId: "beige" }
    },
    {
      id: "women-trench-classic",
      name: "Tee + Cardigan + Trench",
      season: "winter",
      base: { typeId: "t-shirt", colorId: "white" },
      mid: { typeId: "cardigan", colorId: "navy" },
      outer: { typeId: "trench-long-coat", colorId: "beige" },
      bottom: { colorId: "navy" },
      accessory: { enabled: true, name: "Scarf", colorId: "maroon" }
    },
    {
      id: "women-indian-festive",
      name: "Kurti + Ethnic jacket + Dupatta",
      season: "mild",
      base: { typeId: "kurti-kurta", colorId: "cream" },
      mid: { typeId: "dupatta-stole", colorId: "teal" },
      outer: { typeId: "ethnic-jacket", colorId: "maroon" },
      bottom: { colorId: "cream" },
      accessory: { enabled: false, name: "Stole", colorId: "mustard" }
    }
  ]
};

/**
 * Get layer options for a specific gender & layer slot ("base", "mid", "outer").
 * Allows preset edge cases (e.g., blouse or overshirt in mid) as well.
 */
export function getLayerTypeOptions(gender, slot, indianWearOnly = false) {
  const all = getClothingByGender(gender, { indianWearOnly });
  if (slot === "base") {
    return all.filter((item) => item.layerRole === "base");
  }
  if (slot === "mid") {
    const mids = all.filter((item) => item.layerRole === "mid");
    const extras = all.filter((item) => item.id === "blouse" || item.id === "shacket-overshirt");
    return [...mids, ...extras.filter((e) => !mids.some((m) => m.id === e.id))];
  }
  return all.filter((item) => item.layerRole === "outer");
}

function getProps(typeId, fallbackRole) {
  if (GARMENT_PHYSICAL_PROPS[typeId]) return GARMENT_PHYSICAL_PROPS[typeId];
  if (fallbackRole === "base") return { thickness: 1.5, fit: "fitted", outerRoom: 0 };
  if (fallbackRole === "mid") return { thickness: 3.0, fit: "tailored", outerRoom: 0 };
  return { thickness: 3.5, fit: "relaxed", outerRoom: 4.0 };
}

/**
 * Score harmony between two layers in a stack, supporting neutral anchoring,
 * tonal (same hue family), and balanced contrast.
 */
function scoreLayerColorPair(innerColor, outerColor, pairLabel) {
  const rel = classifyRelation(innerColor, outerColor);
  const lightDiff = Math.abs(innerColor.hsl.l - outerColor.hsl.l);
  const hueDist = getHueDistance(innerColor.hsl.h, outerColor.hsl.h);

  let score = 74;
  let reason = "";

  // Bold mid layer paired with brighter/clashing outer layer check
  const innerBold = !innerColor.isNeutral && innerColor.hsl.s >= 48;
  const outerBold = !outerColor.isNeutral && outerColor.hsl.s >= 48;

  if (innerColor.id === outerColor.id) {
    if (innerColor.isNeutral || innerColor.id === "navy") {
      score = 82;
      reason = `${pairLabel}: Same ${innerColor.name.toLowerCase()} tone creates a sleek monochrome base—add texture contrast.`;
    } else {
      score = 62;
      reason = `${pairLabel}: Identical ${innerColor.name.toLowerCase()} layers blend together; vary the shade or add a neutral.`;
    }
  } else if (rel === "neutral" || rel === "neutral-anchor") {
    const outerIsAnchor = outerColor.isNeutral || outerColor.hsl.l <= 30;
    if (innerBold && outerIsAnchor) {
      score = 96;
      reason = `${pairLabel}: Neutral/dark ${outerColor.name.toLowerCase()} outer framing lets bold ${innerColor.name.toLowerCase()} shine cleanly.`;
    } else if (lightDiff >= 25) {
      score = 93;
      reason = `${pairLabel}: Clean light-dark separation between ${innerColor.name.toLowerCase()} and ${outerColor.name.toLowerCase()}.`;
    } else {
      score = 87;
      reason = `${pairLabel}: Versatile neutral ${outerColor.isNeutral ? outerColor.name.toLowerCase() : innerColor.name.toLowerCase()} keeps the stack grounded.`;
    }
  } else if (rel === "monochromatic" || (hueDist <= 22 && lightDiff >= 15)) {
    score = 91;
    reason = `${pairLabel}: Tonal ${innerColor.name.toLowerCase()} + ${outerColor.name.toLowerCase()} stay in one hue family with distinct depth.`;
  } else if (rel === "analogous") {
    score = 88;
    reason = `${pairLabel}: Analogous ${innerColor.name.toLowerCase()} and ${outerColor.name.toLowerCase()} transition smoothly across layers.`;
  } else if (rel === "complementary") {
    if (innerBold && outerBold && outerColor.hsl.l > 45) {
      score = 66;
      reason = `${pairLabel}: Both ${innerColor.name.toLowerCase()} and ${outerColor.name.toLowerCase()} are bright; a darker or neutral outer layer balances better.`;
    } else {
      score = 85;
      reason = `${pairLabel}: Controlled complementary contrast between ${innerColor.name.toLowerCase()} and ${outerColor.name.toLowerCase()}.`;
    }
  } else {
    score = outerBold && innerBold ? 61 : 78;
    reason = outerBold && innerBold
      ? `${pairLabel}: Two bold hues (${innerColor.name.toLowerCase()} + ${outerColor.name.toLowerCase()}) compete—ground the outer layer in a neutral.`
      : `${pairLabel}: ${innerColor.name} and ${outerColor.name.toLowerCase()} add lively multi-layer contrast.`;
  }

  return {
    pairLabel,
    innerColor,
    outerColor,
    score,
    label: getScoreLabel(score),
    reason
  };
}

/**
 * Evaluate a full layer configuration against the 6 plain-English rules and HSL color harmony.
 */
export function evaluateLayerStack({
  gender = "men",
  season = "mild",
  base = { enabled: true, typeId: "dress-shirt", colorId: "white" },
  mid = { enabled: true, typeId: "cardigan", colorId: "grey" },
  outer = { enabled: true, typeId: "blazer", colorId: "navy" },
  extra = { enabled: false, name: "Scarf", colorId: "maroon" }
}) {
  const baseItem = base.enabled ? classifyClothingType(base.typeId) : null;
  const midItem = mid.enabled ? classifyClothingType(mid.typeId) : null;
  const outerItem = outer.enabled ? classifyClothingType(outer.typeId) : null;

  const baseProps = baseItem ? getProps(baseItem.id, "base") : null;
  const midProps = midItem ? getProps(midItem.id, "mid") : null;
  const outerProps = outerItem ? getProps(outerItem.id, "outer") : null;

  const baseColor = COLOR_MAP[base.colorId] || COLOR_PALETTE[5];
  const midColor = COLOR_MAP[mid.colorId] || COLOR_PALETTE[6];
  const outerColor = COLOR_MAP[outer.colorId] || COLOR_PALETTE[0];
  const extraColor = COLOR_MAP[extra.colorId] || COLOR_PALETTE[3];

  const activeLayers = [
    baseItem && { slot: "base", item: baseItem, props: baseProps, color: baseColor },
    midItem && { slot: "mid", item: midItem, props: midProps, color: midColor },
    outerItem && { slot: "outer", item: outerItem, props: outerProps, color: outerColor }
  ].filter(Boolean);

  const visibleCount = activeLayers.length + (extra.enabled ? 1 : 0);

  // Evaluate the 6 explicit rules
  const rules = [];

  // Rule 1: Thin & fitted inside, thicker & looser outside
  let rule1Pass = true;
  let rule1Msg = "Thin and fitted inside, thicker and looser outside: Layer weights increase cleanly from inner to outer.";
  if (baseProps && midProps && baseProps.thickness > midProps.thickness) {
    rule1Pass = false;
    rule1Msg = `Thickness mismatch: ${baseItem.name} is heavier than ${midItem.name}. Keep thinner fabrics inside.`;
  } else if (midProps && outerProps && midProps.thickness > outerProps.thickness + 0.5) {
    rule1Pass = false;
    rule1Msg = `Thickness mismatch: ${midItem.name} is bulkier than ${outerItem.name}. Outer layers should be heavier/looser.`;
  } else if (baseProps && outerProps && !midProps && baseProps.thickness > outerProps.thickness) {
    rule1Pass = false;
    rule1Msg = `Thickness mismatch: ${baseItem.name} feels heavier than ${outerItem.name}.`;
  }
  rules.push({ id: 1, status: rule1Pass ? "pass" : "warn", text: rule1Msg });

  // Rule 2: Maximum 3 visible layers
  const rule2Pass = visibleCount <= 3;
  rules.push({
    id: 2,
    status: rule2Pass ? "pass" : "warn",
    text: rule2Pass
      ? `Max 3 visible layers respected (${visibleCount} visible layer${visibleCount === 1 ? "" : "s"}).`
      : `Too many layers (${visibleCount} visible): Limit to 3 visible layers so the silhouette doesn't look bulky.`
  });

  // Rule 3: Outfit must still look complete if outer layer is removed
  let rule3Pass = true;
  let rule3Msg = "Removable outer check: Your inner layers still form a complete outfit if you take off the outer layer.";
  if (!baseItem) {
    rule3Pass = false;
    rule3Msg = "Missing base layer: Add a base garment so you aren't left bare if the outer layer comes off.";
  } else if (baseProps.undershirtRisk && !midItem && outerItem) {
    rule3Pass = false;
    rule3Msg = `${baseItem.name} alone can look like an undershirt if you remove ${outerItem.name}—add a mid layer or swap the base.`;
  }
  rules.push({ id: 3, status: rule3Pass ? "pass" : "warn", text: rule3Msg });

  // Rule 4: Mid layer must complement base and outer in shape, color, thickness
  let rule4Pass = true;
  let rule4Msg = "Mid layer bridge: No mid layer active; base and outer pair directly.";
  if (midItem) {
    const midBaseRel = baseItem ? classifyRelation(baseColor, midColor) : "neutral";
    const midOuterRel = outerItem ? classifyRelation(midColor, outerColor) : "neutral";
    const formalityGap = baseItem && baseItem.formality === "formal" && midItem.formality === "casual" && outerItem && outerItem.formality === "formal";

    if (formalityGap) {
      rule4Pass = false;
      rule4Msg = `Mid-layer clash: Casual ${midItem.name} breaks the formal flow between ${baseItem.name} and ${outerItem.name}.`;
    } else if (midBaseRel === "accent" && midOuterRel === "accent") {
      rule4Pass = false;
      rule4Msg = `Mid-layer color: ${midColor.name} ${midItem.name} pulls away from both base and outer—pick a tonal or neutral bridge.`;
    } else {
      rule4Msg = `Mid-layer bridge: ${midItem.name} (${midColor.name}) complements ${baseItem ? baseItem.name : "base"} and ${outerItem ? outerItem.name : "the outfit"} in weight and color.`;
    }
  }
  rules.push({ id: 4, status: rule4Pass ? "pass" : "warn", text: rule4Msg });

  // Rule 5: Outer layer needs room for layers under it
  let rule5Pass = true;
  let rule5Msg = "Outer roominess: Outer layer fits comfortably over your inner layers.";
  if (outerItem) {
    const innerBulk = midProps ? midProps.thickness : (baseProps ? baseProps.thickness : 1);
    if (innerBulk > outerProps.outerRoom) {
      rule5Pass = false;
      rule5Msg = `Tight fit warning: ${outerItem.name} (${outerProps.fit}) may pull tightly over ${midItem ? midItem.name : baseItem.name}. Size up or pick a thinner inner layer.`;
    }
  }
  rules.push({ id: 5, status: rule5Pass ? "pass" : "warn", text: rule5Msg });

  // Rule 6: Season recommendation
  const seasonSpec = SEASON_GUIDANCE[season] || SEASON_GUIDANCE.mild;
  let rule6Pass = true;
  if (season === "summer" && visibleCount > 1) {
    rule6Pass = false;
  } else if (season === "mild" && visibleCount > 2) {
    rule6Pass = false;
  } else if (season === "winter" && visibleCount < 3) {
    rule6Pass = false;
  }
  rules.push({
    id: 6,
    status: rule6Pass ? "pass" : "warn",
    text: rule6Pass
      ? seasonSpec.summary
      : `${seasonSpec.summary} (Currently ${visibleCount} layer${visibleCount === 1 ? "" : "s"} active.)`
  });

  // Pairwise & Full-Stack Color Harmony Scores
  const pairScores = [];
  if (baseItem && midItem) {
    pairScores.push(scoreLayerColorPair(baseColor, midColor, "Base + Mid"));
  }
  if (midItem && outerItem) {
    pairScores.push(scoreLayerColorPair(midColor, outerColor, "Mid + Outer"));
  }
  if (baseItem && outerItem) {
    pairScores.push(scoreLayerColorPair(baseColor, outerColor, "Base + Outer"));
  }
  if (extra.enabled && activeLayers.length > 0) {
    const topLayer = activeLayers[activeLayers.length - 1];
    pairScores.push(scoreLayerColorPair(topLayer.color, extraColor, `Top Layer + ${extra.name || "Scarf"}`));
  }

  let stackScore = 88;
  if (pairScores.length > 0) {
    const avg = pairScores.reduce((sum, p) => sum + p.score, 0) / pairScores.length;
    const warnCount = rules.filter((r) => r.status === "warn").length;
    stackScore = Math.max(35, Math.min(98, Math.round(avg - warnCount * 4)));
  }

  const stackSummary = pairScores.length === 0
    ? `Single ${baseColor.name.toLowerCase()} base layer keeps ${season} dressing light and clean.`
    : stackScore >= 85
      ? "Strong color and thickness balance across your layer stack."
      : stackScore >= 70
        ? "Wearable stack—check any highlighted rule tips to sharpen the fit or color contrast."
        : "Layers clash in color or bulk; try grounding the outer layer in a dark neutral.";

  return {
    gender,
    season,
    visibleCount,
    rules,
    pairScores,
    stackScore,
    stackLabel: getScoreLabel(stackScore),
    stackSummary,
    resolved: {
      baseItem,
      midItem,
      outerItem,
      baseColor,
      midColor,
      outerColor,
      extraColor
    }
  };
}
