/**
 * ColorMatch — My Wardrobe & Outfit Builder (Phase 4)
 * Persists user clothing items in localStorage, supports filters, JSON backup,
 * "Build outfit from my wardrobe", and "Complete this outfit".
 */

import {
  COLOR_MAP,
  COLOR_PALETTE,
  getClosestPaletteColor,
  getOutfitCombinations,
  scoreColorPair,
  buildExplanation,
  getScoreLabel
} from "./colorEngine.js";
import { classifyClothingType } from "./clothingData.js";
import { evaluateLayerStack } from "./layeringEngine.js";

const STORAGE_KEY = "colormatch_wardrobe_v1";

/** Load all saved wardrobe items from localStorage safely. */
export function loadWardrobe() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Persist wardrobe array back to localStorage. */
function persistWardrobe(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return items;
}

/** Add a new clothing item to the wardrobe. */
export function addWardrobeItem(input) {
  const items = loadWardrobe();
  const typeMeta = classifyClothingType(input.typeId);
  const paletteMatch = getClosestPaletteColor(input.hex || "#1B365D");

  const record = {
    id: "item_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
    gender: input.gender || (typeMeta ? typeMeta.gender : "unisex"),
    typeId: input.typeId || "t-shirt",
    typeName: input.typeName || (typeMeta ? typeMeta.name : "T-shirt"),
    category: input.category || (typeMeta ? typeMeta.category : "Base Tops"),
    layerRole: input.layerRole || (typeMeta ? typeMeta.layerRole : "base"),
    colorName: input.colorName || paletteMatch.name,
    colorId: input.colorId || paletteMatch.id,
    hex: input.hex || paletteMatch.hex,
    occasions: input.occasions || (typeMeta ? typeMeta.occasions : ["Casual"]),
    nickname: (input.nickname || "").trim(),
    isIndianWear: Boolean(input.isIndianWear ?? (typeMeta ? typeMeta.isIndianWear : false)),
    dateAdded: new Date().toISOString()
  };

  const next = [record, ...items];
  persistWardrobe(next);
  return { item: record, items: next };
}

/** Update an existing item by ID. */
export function updateWardrobeItem(id, patch) {
  const items = loadWardrobe();
  const next = items.map((item) => {
    if (item.id !== id) return item;
    const updated = { ...item, ...patch };
    if (patch.hex && !patch.colorId) {
      updated.colorId = getClosestPaletteColor(patch.hex).id;
    }
    if (patch.typeId) {
      const meta = classifyClothingType(patch.typeId);
      if (meta) {
        updated.typeName = meta.name;
        updated.category = meta.category;
        updated.layerRole = patch.layerRole || meta.layerRole;
        updated.occasions = meta.occasions;
        updated.isIndianWear = meta.isIndianWear;
      }
    }
    return updated;
  });
  persistWardrobe(next);
  return next;
}

/** Delete an item by ID. */
export function deleteWardrobeItem(id) {
  const items = loadWardrobe().filter((item) => item.id !== id);
  persistWardrobe(items);
  return items;
}

/** Filter wardrobe items by gender, layerRole, color, occasion, or Indian wear flag. */
export function filterWardrobeItems(items, { gender = "all", layerRole = "all", color = "all", occasion = "all", indianWearOnly = false } = {}) {
  return items.filter((item) => {
    if (gender !== "all" && item.gender !== gender && item.gender !== "unisex") return false;
    if (layerRole !== "all" && item.layerRole !== layerRole) return false;
    if (color !== "all" && item.colorId !== color && item.colorName.toLowerCase() !== color.toLowerCase()) return false;
    if (occasion !== "all" && (!Array.isArray(item.occasions) || !item.occasions.includes(occasion))) return false;
    if (indianWearOnly && !item.isIndianWear) return false;
    return true;
  });
}

/** Export wardrobe JSON string for backup download. */
export function exportWardrobeJson() {
  return JSON.stringify(
    {
      app: "ColorMatch",
      version: 1,
      exportedAt: new Date().toISOString(),
      items: loadWardrobe()
    },
    null,
    2
  );
}

/** Import wardrobe JSON backup (merges or replaces safely). */
export function importWardrobeJson(jsonText, replace = false) {
  const parsed = JSON.parse(jsonText);
  const incoming = Array.isArray(parsed) ? parsed : parsed.items;
  if (!Array.isArray(incoming)) {
    throw new Error("Invalid backup format: expected an array of wardrobe items.");
  }

  const sanitized = incoming
    .filter((entry) => entry && typeof entry === "object" && entry.typeName && entry.hex)
    .map((entry) => {
      const paletteMatch = getClosestPaletteColor(entry.hex);
      return {
        id: entry.id || "item_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
        gender: entry.gender || "unisex",
        typeId: entry.typeId || "t-shirt",
        typeName: String(entry.typeName),
        category: String(entry.category || "Base Tops"),
        layerRole: String(entry.layerRole || "base"),
        colorName: String(entry.colorName || paletteMatch.name),
        colorId: entry.colorId || paletteMatch.id,
        hex: entry.hex,
        occasions: Array.isArray(entry.occasions) ? entry.occasions : ["Casual"],
        nickname: String(entry.nickname || ""),
        isIndianWear: Boolean(entry.isIndianWear),
        dateAdded: entry.dateAdded || new Date().toISOString()
      };
    });

  const existing = replace ? [] : loadWardrobe();
  const existingIds = new Set(existing.map((i) => i.id));
  const merged = [...existing, ...sanitized.filter((i) => !existingIds.has(i.id))];
  persistWardrobe(merged);
  return merged;
}

/** Resolve a wardrobe item's color to the nearest core palette object for scoring. */
function resolveColorObj(item) {
  return COLOR_MAP[item.colorId] || getClosestPaletteColor(item.hex);
}

/**
 * "Build outfit from my wardrobe":
 * Generates up to 3 scored outfit combinations from owned items, including layered options
 * when the user owns base + mid/outer pieces.
 */
export function buildOutfitsFromWardrobe(items, { gender = "men", occasion = "Casual", indianWear = false } = {}) {
  const pool = items.filter((item) => {
    const gMatch = item.gender === gender || item.gender === "unisex";
    const iMatch = !indianWear || item.isIndianWear;
    return gMatch && iMatch;
  });

  const bases = pool.filter((i) => i.layerRole === "base" || i.layerRole === "fullbody");
  const mids = pool.filter((i) => i.layerRole === "mid");
  const outers = pool.filter((i) => i.layerRole === "outer");
  const bottoms = pool.filter((i) => i.layerRole === "bottom");
  const footwear = pool.filter((i) => i.layerRole === "footwear");
  const accessories = pool.filter((i) => i.layerRole === "accessory");

  if (bases.length === 0) {
    return {
      ok: false,
      message: "Add at least one base top or full-body item for " + (gender === "women" ? "Women" : "Men") + " to build outfits from your wardrobe.",
      outfits: []
    };
  }

  const strategies = [
    { id: "neutral", title: "Balanced Everyday Combo", preferLayered: false },
    { id: "analogous", title: "Layered Wardrobe Look", preferLayered: true },
    { id: "complementary", title: "Bold Wardrobe Contrast", preferLayered: mids.length > 0 || outers.length > 0 }
  ];

  const outfits = [];
  const usedSignatures = new Set();

  strategies.forEach((strat, idx) => {
    const anchor = bases[idx % bases.length];
    const anchorColor = resolveColorObj(anchor);
    const pieces = [{ slotLabel: anchor.layerRole === "fullbody" ? "Main Outfit" : "Base", item: anchor, reason: "Chosen anchor piece from your wardrobe." }];
    const pairScores = [];

    const pickBestOwned = (candidates, role, slotLabel) => {
      if (candidates.length === 0) return null;
      const scored = candidates.map((cand) => {
        const candColor = resolveColorObj(cand);
        const s = scoreColorPair(anchorColor, candColor, occasion, role, strat.id, indianWear);
        return { cand, candColor, score: s };
      }).sort((a, b) => b.score - a.score);

      const pick = scored[Math.min(idx % scored.length, scored.length - 1)];
      pairScores.push(pick.score);
      pieces.push({
        slotLabel,
        item: pick.cand,
        reason: buildExplanation(anchorColor, pick.candColor, occasion, slotLabel, indianWear)
      });
      return pick.cand;
    };

    let chosenMid = null;
    let chosenOuter = null;
    if (anchor.layerRole !== "fullbody") {
      pickBestOwned(bottoms, "primary", "Bottom");
      if (strat.preferLayered && mids.length > 0 && (idx !== 2 || outers.length === 0)) {
        chosenMid = pickBestOwned(mids, "primary", "Mid Layer");
      }
      if ((strat.preferLayered || outers.length > 0) && outers.length > 0 && idx > 0) {
        chosenOuter = pickBestOwned(outers, "primary", "Outer Layer");
      }
    }
    pickBestOwned(footwear, "accessory", "Footwear");
    pickBestOwned(accessories, "accessory", "Accessory");

    // If layered pieces are present, blend in layeringEngine stack score
    let finalScore = pairScores.length > 0
      ? Math.round(pairScores.reduce((a, b) => a + b, 0) / pairScores.length)
      : 82;

    if (chosenMid || chosenOuter) {
      const layerEval = evaluateLayerStack({
        gender,
        season: (chosenMid && chosenOuter) ? "winter" : "mild",
        base: { enabled: true, typeId: anchor.typeId, colorId: anchorColor.id },
        mid: { enabled: Boolean(chosenMid), typeId: chosenMid ? chosenMid.typeId : "cardigan", colorId: chosenMid ? resolveColorObj(chosenMid).id : "grey" },
        outer: { enabled: Boolean(chosenOuter), typeId: chosenOuter ? chosenOuter.typeId : "blazer", colorId: chosenOuter ? resolveColorObj(chosenOuter).id : "navy" }
      });
      finalScore = Math.round((finalScore + layerEval.stackScore) / 2);
    }

    const sig = pieces.map((p) => p.item.id).join("|");
    if (!usedSignatures.has(sig)) {
      usedSignatures.add(sig);
      outfits.push({
        title: strat.title,
        isLayered: Boolean(chosenMid || chosenOuter),
        score: finalScore,
        label: getScoreLabel(finalScore),
        pieces
      });
    }
  });

  return {
    ok: true,
    message: outfits.length + " outfit combination" + (outfits.length === 1 ? "" : "s") + " built from your wardrobe.",
    outfits
  };
}

/**
 * "Complete this outfit":
 * Given 1 owned item, match against owned items where available and suggest
 * missing pieces from the color engine.
 */
export function completeOutfitFromItem(anchorItem, allItems, { gender = null, occasion = "Casual", indianWear = false } = {}) {
  const mode = anchorItem.gender === "women"
    ? "women"
    : anchorItem.gender === "men"
      ? "men"
      : (gender === "women" ? "women" : "men");
  const typeMeta = classifyClothingType(anchorItem.typeId);
  const slot = (typeMeta && typeMeta.matcherSlot && typeMeta.matcherSlot[mode])
    || (mode === "women" ? "top" : "shirt");
  const anchorColor = resolveColorObj(anchorItem);

  const combos = getOutfitCombinations({
    mode,
    anchorGarment: slot,
    anchorColorId: anchorColor.id,
    occasion,
    indianWear
  });

  const bestCombo = combos[0];
  const ownedMatches = allItems.filter((other) => {
    if (other.id === anchorItem.id) return false;
    if (other.gender !== mode && other.gender !== "unisex") return false;
    return other.layerRole !== anchorItem.layerRole;
  });

  const completions = bestCombo.items.map((suggestion) => {
    if (suggestion.isAnchor) {
      return {
        garmentLabel: suggestion.garmentLabel,
        source: "owned-anchor",
        colorName: anchorItem.colorName,
        hex: anchorItem.hex,
        itemName: anchorItem.nickname || anchorItem.typeName,
        explanation: "Your chosen wardrobe piece."
      };
    }

    // Look for an owned item in that matching slot or closest color
    const matchingOwned = ownedMatches.find((owned) => {
      const m = classifyClothingType(owned.typeId);
      const ownedSlot = m && m.matcherSlot && m.matcherSlot[mode];
      return ownedSlot === suggestion.garmentId && resolveColorObj(owned).id === suggestion.color.id;
    }) || ownedMatches.find((owned) => {
      const m = classifyClothingType(owned.typeId);
      const ownedSlot = m && m.matcherSlot && m.matcherSlot[mode];
      return ownedSlot === suggestion.garmentId;
    });

    if (matchingOwned) {
      const ownedColor = resolveColorObj(matchingOwned);
      const score = scoreColorPair(anchorColor, ownedColor, occasion, "primary", "neutral", indianWear);
      return {
        garmentLabel: suggestion.garmentLabel,
        source: "owned",
        colorName: matchingOwned.colorName,
        hex: matchingOwned.hex,
        itemName: matchingOwned.nickname || matchingOwned.typeName,
        explanation: `From your wardrobe (${score}% match): ` + buildExplanation(anchorColor, ownedColor, occasion, suggestion.garmentLabel, indianWear)
      };
    }

    return {
      garmentLabel: suggestion.garmentLabel,
      source: "suggested",
      colorName: suggestion.color.name,
      hex: suggestion.color.hex,
      itemName: "Suggested addition",
      explanation: suggestion.explanation
    };
  });

  return {
    score: bestCombo.score,
    label: bestCombo.label,
    completions
  };
}
