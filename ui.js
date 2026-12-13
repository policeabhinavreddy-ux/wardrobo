/**
 * Wardrobo — Modular UI Controller (Light-Only Editorial Redesign)
 * Coordinates the Men/Women split hero, 6 scrollable sections, 7 garment tabs,
 * sticky palette showcase, layering builder, on-device scan, and wardrobe.
 */

import {
  GARMENTS_BY_MODE,
  OCCASIONS,
  COLOR_PALETTE,
  COLOR_MAP,
  NAMED_CLOTHING_COLORS,
  getClosestPaletteColor,
  getOutfitCombinations
} from "./colorEngine.js";

import {
  getClothingByGender,
  classifyClothingType
} from "./clothingData.js";

import {
  SEASON_GUIDANCE,
  LAYER_PRESETS,
  getLayerTypeOptions,
  evaluateLayerStack
} from "./layeringEngine.js";

import {
  sampleRegionColor,
  extractDominantColors,
  analyzeHexColor,
  startCameraStream,
  stopCameraStream
} from "./colorDetect.js";

import {
  loadWardrobe,
  addWardrobeItem,
  updateWardrobeItem,
  deleteWardrobeItem,
  filterWardrobeItems,
  exportWardrobeJson,
  importWardrobeJson,
  buildOutfitsFromWardrobe,
  completeOutfitFromItem
} from "./wardrobe.js";

import { initContinuousBackground } from "./background.js";

let bgController = null;

const GENDER_STORAGE_KEY = "wardrobo_gender_v1";

const GARMENT_TABS = [
  { id: "Tops", label: "Tops" },
  { id: "Layers", label: "Layers" },
  { id: "Bottoms", label: "Bottoms" },
  { id: "Footwear", label: "Footwear" },
  { id: "Accessories", label: "Accessories" },
  { id: "Indian wear", label: "Indian wear" },
  { id: "Indo-western", label: "Indo-western" }
];

const SHOWCASE_PALETTES = [
  { label: "Step 1: Coastal navy & sand", top: "#1B365D", bottom: "#D8C6A8", accent: "#A66E38" },
  { label: "Step 2: Botanical olive & cream", top: "#556B2F", bottom: "#F1E8D6", accent: "#EB6147" },
  { label: "Step 3: Plum rose & lavender", top: "#4F3037", bottom: "#E7D8F1", accent: "#B76E79" },
  { label: "Step 4: Festive emerald & gold", top: "#00A896", bottom: "#F4C542", accent: "#F72585" }
];

const STATIC_ICONS = {
  check: '<svg class="ui-icon sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/></svg>',
  alert: '<svg class="ui-icon sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
  base: '<svg class="ui-icon xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>',
  mid: '<svg class="ui-icon xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/></svg>',
  outer: '<svg class="ui-icon xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H9l-5 4v14h5v-9h6v9h5V6l-5-4Z"/></svg>',
  bottom: '<svg class="ui-icon xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l2 18h-5l-3-10-3 10H4L6 3Z"/></svg>',
  footwear: '<svg class="ui-icon xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16v-4l4-5 4 3c2 1.5 5 2 8 2v4H4Z"/></svg>',
  accessory: '<svg class="ui-icon xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/></svg>',
  fullbody: '<svg class="ui-icon xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3h8l-1 6 4 12H5L9 9 8 3Z"/></svg>'
};

const state = {
  mode: "men",
  indianWear: false,

  // Color & Matching state
  occasion: "Casual",
  anchorGarment: "shirt",
  anchorColorId: "navy",
  selectedComboIndex: 0,
  combinations: [],
  garmentTab: "Tops",
  classifierQuery: "",
  selectedTypeId: "casual-shirt",

  // Layering state
  layerSeason: "mild",
  layers: {
    men: {
      base: { enabled: true, typeId: "dress-shirt", colorId: "white" },
      mid: { enabled: true, typeId: "cardigan", colorId: "grey" },
      outer: { enabled: true, typeId: "blazer", colorId: "navy" },
      bottom: { colorId: "charcoal" },
      extra: { enabled: false, name: "Scarf", colorId: "maroon" }
    },
    women: {
      base: { enabled: true, typeId: "camisole", colorId: "cream" },
      mid: { enabled: true, typeId: "blouse", colorId: "pink" },
      outer: { enabled: true, typeId: "blazer", colorId: "charcoal" },
      bottom: { colorId: "black" },
      extra: { enabled: false, name: "Scarf", colorId: "maroon" }
    }
  },

  // Scan state
  cameraStream: null,
  cameraRequestToken: 0,
  isFrozen: false,
  hasImageSource: false,
  detectedColor: analyzeHexColor("#1B365D"),
  dominantColors: [],

  // Wardrobe state
  wardrobeItems: [],
  wardrobeFilterRole: "all",
  wardrobeFilterColor: "all",
  wardrobeFilterOccasion: "all",
  editingItemId: null,
  builtOutfitsResult: null,
  completedOutfitResult: null,
  completedAnchorItem: null
};

const dom = {};

function cacheDom() {
  dom.root = document.documentElement;
  dom.modeButtons = document.querySelectorAll(".mode-btn");
  dom.indianWearToggle = document.getElementById("indian-wear-toggle");
  dom.navLinks = document.querySelectorAll("[data-section]");
  dom.heroPanels = document.querySelectorAll(".hero-panel");
  dom.heroJumpButtons = document.querySelectorAll("[data-jump-target]");

  // Section 1 & 2
  dom.occasionList = document.getElementById("occasion-list");
  dom.garmentList = document.getElementById("garment-list");
  dom.activeGarmentLabel = document.getElementById("active-garment-label");
  dom.colorGrid = document.getElementById("color-grid");
  dom.garmentTabsBar = document.getElementById("garment-tabs-bar");
  dom.classifierSearch = document.getElementById("classifier-search");
  dom.classifierChips = document.getElementById("classifier-chips");
  dom.classifierResult = document.getElementById("classifier-result");

  // Section 3 (Preview & Sticky Showcase)
  dom.svgMen = document.getElementById("svg-men");
  dom.svgWomen = document.getElementById("svg-women");
  dom.previewSummary = document.getElementById("preview-summary");
  dom.previewScoreBadge = document.getElementById("preview-score-badge");
  dom.previewLegend = document.getElementById("preview-legend");
  dom.suggestionsList = document.getElementById("suggestions-list");
  dom.colorWheel = document.getElementById("match-color-wheel");
  dom.wheelCaption = document.getElementById("wheel-caption");
  dom.showcaseTop = document.getElementById("showcase-top");
  dom.showcaseBottom = document.getElementById("showcase-bottom");
  dom.showcaseAccent = document.getElementById("showcase-accent");
  dom.showcaseActiveLabel = document.getElementById("showcase-active-label");
  dom.showcaseStepCards = document.querySelectorAll(".palette-step-card");

  // Section 4 (Layers)
  dom.layerSeasons = document.getElementById("layer-seasons");
  dom.layerPresets = document.getElementById("layer-presets");
  dom.layerBuilderControls = document.getElementById("layer-builder-controls");
  dom.layerSvgMen = document.getElementById("layer-svg-men");
  dom.layerSvgWomen = document.getElementById("layer-svg-women");
  dom.layerPreviewSummary = document.getElementById("layer-preview-summary");
  dom.layerStackBadge = document.getElementById("layer-stack-badge");
  dom.layerStackSummary = document.getElementById("layer-stack-summary");
  dom.layerPairScores = document.getElementById("layer-pair-scores");
  dom.layerRulesList = document.getElementById("layer-rules-list");

  // Section 5 (Scan)
  dom.secScan = document.getElementById("sec-scan");
  dom.btnStartCamera = document.getElementById("btn-start-camera");
  dom.btnFreezeFrame = document.getElementById("btn-freeze-frame");
  dom.btnStopCamera = document.getElementById("btn-stop-camera");
  dom.scanFileInput = document.getElementById("scan-file-input");
  dom.scanStatus = document.getElementById("scan-status");
  dom.scanViewport = document.getElementById("scan-viewport");
  dom.scanVideo = document.getElementById("scan-video");
  dom.scanCanvas = document.getElementById("scan-canvas");
  dom.scanPlaceholder = document.getElementById("scan-placeholder");
  dom.scanSwatch = document.getElementById("scan-swatch");
  dom.scanColorName = document.getElementById("scan-color-name");
  dom.scanColorHex = document.getElementById("scan-color-hex");
  dom.scanConfidence = document.getElementById("scan-confidence");
  dom.scanColorAdjust = document.getElementById("scan-color-adjust");
  dom.scanDominantList = document.getElementById("scan-dominant-list");
  dom.scanTypeSelect = document.getElementById("scan-type-select");
  dom.scanNickname = document.getElementById("scan-nickname");
  dom.btnScanSave = document.getElementById("btn-scan-save");
  dom.btnScanMatch = document.getElementById("btn-scan-match");
  dom.scanSaveFeedback = document.getElementById("scan-save-feedback");

  // Section 6 (Wardrobe)
  dom.wardrobeAddForm = document.getElementById("wardrobe-add-form");
  dom.wardrobeAddType = document.getElementById("wardrobe-add-type");
  dom.wardrobeAddColor = document.getElementById("wardrobe-add-color");
  dom.wardrobeAddNickname = document.getElementById("wardrobe-add-nickname");
  dom.wardrobeFilterRole = document.getElementById("wardrobe-filter-role");
  dom.wardrobeFilterColor = document.getElementById("wardrobe-filter-color");
  dom.wardrobeFilterOccasion = document.getElementById("wardrobe-filter-occasion");
  dom.btnExportWardrobe = document.getElementById("btn-export-wardrobe");
  dom.inputImportWardrobe = document.getElementById("input-import-wardrobe");
  dom.wardrobeStatus = document.getElementById("wardrobe-status");
  dom.wardrobeCount = document.getElementById("wardrobe-count");
  dom.wardrobeGrid = document.getElementById("wardrobe-grid");
  dom.btnBuildOutfits = document.getElementById("btn-build-wardrobe-outfits");
  dom.wardrobeBuiltOutfits = document.getElementById("wardrobe-built-outfits");
  dom.wardrobeCompletePanel = document.getElementById("wardrobe-complete-panel");
}

function getScoreClass(label) {
  return "score-" + label.toLowerCase();
}

function createRoleIconSpan(role) {
  const span = document.createElement("span");
  span.className = "chip-icon";
  span.setAttribute("aria-hidden", "true");
  span.innerHTML = STATIC_ICONS[role] || STATIC_ICONS.base;
  return span;
}

// ============================================================================
// GENDER THEME SWITCHING & HERO EXPANSION
// ============================================================================

function loadSavedGender() {
  try {
    const saved = localStorage.getItem(GENDER_STORAGE_KEY);
    return saved === "women" ? "women" : "men";
  } catch {
    return "men";
  }
}

function applyThemeAttributes() {
  dom.root.setAttribute("data-gender", state.mode);
  dom.root.setAttribute("data-festive", String(state.indianWear));

  dom.modeButtons.forEach((btn) => {
    const active = btn.getAttribute("data-mode") === state.mode;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  dom.indianWearToggle.classList.toggle("is-active", state.indianWear);
  dom.indianWearToggle.setAttribute("aria-pressed", String(state.indianWear));

  dom.heroPanels.forEach((panel) => {
    panel.classList.toggle("is-expanded", panel.getAttribute("data-hero-gender") === state.mode);
  });

  if (bgController) {
    bgController.setTheme({ mode: state.mode, indianWear: state.indianWear });
  }
}

function setGenderMode(nextMode, { persist = true } = {}) {
  const normalized = nextMode === "women" ? "women" : "men";
  const changed = state.mode !== normalized;
  state.mode = normalized;

  if (persist) {
    try {
      localStorage.setItem(GENDER_STORAGE_KEY, normalized);
    } catch {}
  }

  if (changed) {
    state.anchorGarment = GARMENTS_BY_MODE[normalized][0].id;
    state.classifierQuery = "";
    dom.classifierSearch.value = "";
    state.selectedTypeId = state.indianWear
      ? (normalized === "women" ? "kurti-kurta" : "kurta")
      : (normalized === "women" ? "blouse" : "casual-shirt");
    state.selectedComboIndex = 0;
  }

  applyThemeAttributes();
  renderColorAndPreviewSections();
  renderGarmentsSection();
  renderLayersView();
  populateScanTypeOptions();
  renderWardrobeView();
}

// ============================================================================
// SECTION 1 & 3: COLOR PICKER, PREVIEW, COLOR WHEEL, 3 COMBOS
// ============================================================================

function recomputeCombinations() {
  state.combinations = getOutfitCombinations({
    mode: state.mode,
    anchorGarment: state.anchorGarment,
    anchorColorId: state.anchorColorId,
    occasion: state.occasion,
    indianWear: state.indianWear
  });
  if (state.selectedComboIndex >= state.combinations.length) {
    state.selectedComboIndex = 0;
  }
}

function renderOccasions() {
  dom.occasionList.innerHTML = "";
  OCCASIONS.forEach((occ) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "occasion-btn" + (state.occasion === occ ? " is-active" : "");
    btn.textContent = occ;
    btn.setAttribute("aria-pressed", String(state.occasion === occ));
    btn.addEventListener("click", () => {
      if (state.occasion === occ) return;
      state.occasion = occ;
      state.selectedComboIndex = 0;
      renderColorAndPreviewSections();
    });
    dom.occasionList.appendChild(btn);
  });
}

function renderGarments() {
  const garments = GARMENTS_BY_MODE[state.mode];
  const activeCombo = state.combinations[state.selectedComboIndex];
  const selectedType = classifyClothingType(state.selectedTypeId);
  dom.garmentList.innerHTML = "";

  garments.forEach((g) => {
    const isSelected = state.anchorGarment === g.id;
    const colorId = activeCombo ? activeCombo.colors[g.id] : state.anchorColorId;
    const colorObj = COLOR_MAP[colorId] || COLOR_PALETTE[0];

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "garment-btn" + (isSelected ? " is-active" : "");
    btn.setAttribute("aria-pressed", String(isSelected));

    const swatch = document.createElement("span");
    swatch.className = "garment-btn-swatch";
    swatch.style.backgroundColor = colorObj.hex;
    swatch.setAttribute("aria-hidden", "true");

    const textWrap = document.createElement("span");
    textWrap.className = "garment-btn-text";

    const nameEl = document.createElement("span");
    nameEl.className = "garment-btn-name";
    nameEl.textContent = g.label;

    const colorEl = document.createElement("span");
    colorEl.className = "garment-btn-color";
    colorEl.textContent = colorObj.name;

    textWrap.appendChild(nameEl);
    textWrap.appendChild(colorEl);
    btn.appendChild(swatch);
    btn.appendChild(textWrap);

    btn.addEventListener("click", () => {
      if (state.anchorGarment === g.id) return;
      const currentCombo = state.combinations[state.selectedComboIndex];
      if (currentCombo && currentCombo.colors[g.id]) {
        state.anchorColorId = currentCombo.colors[g.id];
      }
      state.anchorGarment = g.id;
      state.selectedComboIndex = 0;
      renderColorAndPreviewSections();
    });

    dom.garmentList.appendChild(btn);

    if (isSelected) {
      const mappedMatches = selectedType &&
        selectedType.matcherSlot &&
        selectedType.matcherSlot[state.mode] === g.id;
      dom.activeGarmentLabel.textContent = mappedMatches
        ? `for ${g.label} (${selectedType.name})`
        : `for ${g.label}`;
    }
  });
}

function renderColorGrid() {
  dom.colorGrid.innerHTML = "";
  COLOR_PALETTE.forEach((colorObj) => {
    const isSelected = state.anchorColorId === colorObj.id;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "color-swatch-btn" + (isSelected ? " is-selected" : "");
    btn.setAttribute("aria-pressed", String(isSelected));
    btn.setAttribute("data-color-id", colorObj.id);

    const chip = document.createElement("span");
    chip.className = "swatch-chip";
    chip.style.backgroundColor = colorObj.hex;
    chip.setAttribute("aria-hidden", "true");

    const label = document.createElement("span");
    label.className = "swatch-label";
    label.textContent = colorObj.name;

    btn.appendChild(chip);
    btn.appendChild(label);

    btn.addEventListener("click", () => {
      if (state.anchorColorId === colorObj.id) return;
      state.anchorColorId = colorObj.id;
      state.selectedComboIndex = 0;
      renderColorAndPreviewSections();
    });

    dom.colorGrid.appendChild(btn);
  });
}

function renderColorWheel(activeCombo) {
  const svg = dom.colorWheel;
  svg.innerHTML = "";
  const ns = "http://www.w3.org/2000/svg";
  const cx = 90;
  const cy = 90;
  const ringR = 66;

  for (let i = 0; i < 12; i++) {
    const startDeg = i * 30 - 90;
    const endDeg = (i + 1) * 30 - 90;
    const rad1 = (startDeg * Math.PI) / 180;
    const rad2 = (endDeg * Math.PI) / 180;
    const x1 = cx + ringR * Math.cos(rad1);
    const y1 = cy + ringR * Math.sin(rad1);
    const x2 = cx + ringR * Math.cos(rad2);
    const y2 = cy + ringR * Math.sin(rad2);

    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", `M ${x1} ${y1} A ${ringR} ${ringR} 0 0 1 ${x2} ${y2}`);
    path.setAttribute("stroke", `hsl(${i * 30}, 70%, 48%)`);
    path.setAttribute("stroke-width", "12");
    path.setAttribute("fill", "none");
    path.setAttribute("opacity", "0.42");
    svg.appendChild(path);
  }

  const hub = document.createElementNS(ns, "circle");
  hub.setAttribute("cx", String(cx));
  hub.setAttribute("cy", String(cy));
  hub.setAttribute("r", "20");
  hub.setAttribute("class", "wheel-hub");
  svg.appendChild(hub);

  const hubText = document.createElementNS(ns, "text");
  hubText.setAttribute("x", String(cx));
  hubText.setAttribute("y", String(cy + 3));
  hubText.setAttribute("text-anchor", "middle");
  hubText.setAttribute("class", "wheel-hub-text");
  hubText.textContent = "Neutrals";
  svg.appendChild(hubText);

  if (!activeCombo) return;

  const anchorItem = activeCombo.items.find((i) => i.isAnchor) || activeCombo.items[0];
  const pointFor = (colorObj) => {
    if (colorObj.isNeutral || colorObj.hsl.s <= 16) {
      return { x: cx, y: cy };
    }
    const rad = ((colorObj.hsl.h - 90) * Math.PI) / 180;
    const dist = 34 + (colorObj.hsl.s / 100) * 32;
    return { x: cx + dist * Math.cos(rad), y: cy + dist * Math.sin(rad) };
  };

  const anchorPt = pointFor(anchorItem.color);
  activeCombo.items.forEach((item) => {
    if (item.isAnchor) return;
    const pt = pointFor(item.color);
    const line = document.createElementNS(ns, "line");
    line.setAttribute("x1", String(anchorPt.x));
    line.setAttribute("y1", String(anchorPt.y));
    line.setAttribute("x2", String(pt.x));
    line.setAttribute("y2", String(pt.y));
    line.setAttribute("class", "wheel-chord");
    svg.appendChild(line);
  });

  activeCombo.items.forEach((item) => {
    const pt = pointFor(item.color);
    const dot = document.createElementNS(ns, "circle");
    dot.setAttribute("cx", String(pt.x));
    dot.setAttribute("cy", String(pt.y));
    dot.setAttribute("r", item.isAnchor ? "10" : "7");
    dot.setAttribute("fill", item.color.hex);
    dot.setAttribute("class", item.isAnchor ? "wheel-dot-anchor" : "wheel-dot");
    svg.appendChild(dot);
  });

  dom.wheelCaption.textContent =
    `${activeCombo.subtitle}: ${anchorItem.color.name} (${anchorItem.color.hsl.h}°) paired for ${activeCombo.score}% harmony.`;
}

function renderPreview() {
  const isWomen = state.mode === "women";
  dom.svgMen.classList.toggle("is-hidden", isWomen);
  dom.svgWomen.classList.toggle("is-hidden", !isWomen);

  const activeSvg = isWomen ? dom.svgWomen : dom.svgMen;
  const activeCombo = state.combinations[state.selectedComboIndex];
  if (!activeCombo) return;

  const modeLabel = isWomen ? "Women" : "Men";
  const styleTag = state.indianWear ? " · Indian wear" : "";
  dom.previewSummary.textContent =
    `${modeLabel} · ${state.occasion}${styleTag} · Combination ${state.selectedComboIndex + 1}`;

  dom.previewScoreBadge.textContent = `${activeCombo.score}% · ${activeCombo.label}`;
  dom.previewScoreBadge.className = "score-badge " + getScoreClass(activeCombo.label);

  GARMENTS_BY_MODE[state.mode].forEach((g) => {
    const colorObj = COLOR_MAP[activeCombo.colors[g.id]] || COLOR_PALETTE[0];
    const group = activeSvg.querySelector(`[data-garment="${g.id}"]`);
    if (group) {
      group.querySelectorAll(".garment-fill").forEach((shape) => {
        shape.style.fill = colorObj.hex;
      });
    }
  });

  renderColorWheel(activeCombo);

  dom.previewLegend.innerHTML = "";
  activeCombo.items.forEach((item) => {
    const li = document.createElement("li");
    li.className = "legend-item" + (item.isAnchor ? " is-anchor" : "");

    const dot = document.createElement("span");
    dot.className = "legend-dot";
    dot.style.backgroundColor = item.color.hex;
    dot.setAttribute("aria-hidden", "true");

    const textWrap = document.createElement("div");
    textWrap.className = "legend-text";
    const garmentEl = document.createElement("span");
    garmentEl.className = "legend-garment";
    garmentEl.textContent = item.garmentLabel;
    const colorEl = document.createElement("span");
    colorEl.className = "legend-color";
    colorEl.textContent = item.color.name;

    textWrap.appendChild(garmentEl);
    textWrap.appendChild(colorEl);
    li.appendChild(dot);
    li.appendChild(textWrap);
    dom.previewLegend.appendChild(li);
  });
}

function renderSuggestions() {
  dom.suggestionsList.innerHTML = "";

  state.combinations.forEach((combo, idx) => {
    const isSelected = idx === state.selectedComboIndex;
    const card = document.createElement("button");
    card.type = "button";
    card.className = "combo-card" + (isSelected ? " is-selected" : "");
    card.setAttribute("aria-pressed", String(isSelected));
    card.setAttribute("data-combo-index", String(idx));

    const header = document.createElement("div");
    header.className = "combo-header";

    const titleWrap = document.createElement("div");
    const title = document.createElement("h4");
    title.className = "combo-title";
    title.style.margin = "0";
    title.textContent = `Outfit ${idx + 1}: ${combo.title}`;
    const subtitle = document.createElement("span");
    subtitle.className = "combo-subtitle";
    subtitle.textContent = combo.subtitle;
    titleWrap.appendChild(title);
    titleWrap.appendChild(subtitle);

    const badge = document.createElement("span");
    badge.className = "score-badge " + getScoreClass(combo.label);
    badge.textContent = `${combo.score}% · ${combo.label}`;

    header.appendChild(titleWrap);
    header.appendChild(badge);

    const list = document.createElement("ul");
    list.className = "combo-items";

    combo.items.forEach((item) => {
      const li = document.createElement("li");
      li.className = "combo-item";

      const swatch = document.createElement("span");
      swatch.className = "combo-item-swatch";
      swatch.style.backgroundColor = item.color.hex;
      swatch.setAttribute("aria-hidden", "true");

      const topLine = document.createElement("div");
      topLine.className = "combo-item-top";

      const garmentName = document.createElement("span");
      garmentName.className = "combo-garment-name";
      garmentName.textContent = item.garmentLabel + ":";

      const colorName = document.createElement("span");
      colorName.className = "combo-color-name";
      colorName.textContent = item.color.name;

      topLine.appendChild(garmentName);
      topLine.appendChild(colorName);

      if (item.isAnchor) {
        const anchorTag = document.createElement("span");
        anchorTag.className = "combo-anchor-tag";
        anchorTag.textContent = "Chosen";
        topLine.appendChild(anchorTag);
      }

      const explanation = document.createElement("p");
      explanation.className = "combo-explanation";
      explanation.textContent = item.explanation;

      li.appendChild(swatch);
      li.appendChild(topLine);
      li.appendChild(explanation);
      list.appendChild(li);
    });

    card.appendChild(header);
    card.appendChild(list);

    card.addEventListener("click", () => {
      if (state.selectedComboIndex === idx) return;
      state.selectedComboIndex = idx;
      renderGarments();
      renderPreview();
      renderSuggestions();
    });

    dom.suggestionsList.appendChild(card);
  });
}

function renderColorAndPreviewSections() {
  recomputeCombinations();
  renderOccasions();
  renderGarments();
  renderColorGrid();
  renderPreview();
  renderSuggestions();
}

// ============================================================================
// SECTION 2: GARMENTS (7 Tabs + Search + Icon + Name + Layer-role Badge)
// ============================================================================

function getItemsForGarmentTab(tabId) {
  const all = getClothingByGender(state.mode, { indianWearOnly: false });
  const q = state.classifierQuery.trim().toLowerCase();

  const matchesTab = (item) => {
    if (tabId === "Tops") {
      return item.category === "Base Tops" || item.category === "Dresses";
    }
    if (tabId === "Layers") {
      return item.category === "Mid Layers" || item.category === "Outer Layers";
    }
    if (tabId === "Bottoms") return item.category === "Bottoms";
    if (tabId === "Footwear") return item.category === "Footwear";
    if (tabId === "Accessories") return item.category === "Accessories";
    if (tabId === "Indian wear") return Boolean(item.isIndianWear);
    if (tabId === "Indo-western") {
      return item.category === "Indo-western" ||
        (state.mode === "men" && (item.id === "short-kurta" || item.id === "nehru-jacket" || item.id === "bandhgala"));
    }
    return true;
  };

  return all.filter((item) => {
    if (!matchesTab(item)) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.layerRole.toLowerCase().includes(q) ||
      item.formality.toLowerCase().includes(q)
    );
  });
}

function renderGarmentTabs() {
  dom.garmentTabsBar.innerHTML = "";
  GARMENT_TABS.forEach((tab) => {
    const isActive = state.garmentTab === tab.id;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.role = "tab";
    btn.className = "category-pill" + (isActive ? " is-active" : "");
    btn.textContent = tab.label;
    btn.setAttribute("aria-selected", String(isActive));
    btn.addEventListener("click", () => {
      if (state.garmentTab === tab.id) return;
      state.garmentTab = tab.id;
      renderGarmentTabs();
      renderGarmentTypeCards();
    });
    dom.garmentTabsBar.appendChild(btn);
  });
}

function renderGarmentTypeCards() {
  const items = getItemsForGarmentTab(state.garmentTab);
  dom.classifierChips.innerHTML = "";

  if (items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted-note";
    empty.textContent = "No garments match this tab or search filter.";
    dom.classifierChips.appendChild(empty);
    return;
  }

  if (!items.some((i) => i.id === state.selectedTypeId) && !state.classifierQuery.trim()) {
    state.selectedTypeId = items[0].id;
  }

  items.forEach((item) => {
    const isSelected = state.selectedTypeId === item.id;
    const card = document.createElement("button");
    card.type = "button";
    card.className = "garment-type-card" + (isSelected ? " is-selected" : "");
    card.setAttribute("aria-pressed", String(isSelected));
    card.setAttribute("data-type-id", item.id);

    const top = document.createElement("div");
    top.className = "type-card-top";
    top.appendChild(createRoleIconSpan(item.layerRole));

    const badge = document.createElement("span");
    badge.className = "role-badge";
    badge.textContent = item.layerRole;
    top.appendChild(badge);

    const nameEl = document.createElement("span");
    nameEl.className = "type-card-name";
    nameEl.textContent = item.name;

    card.appendChild(top);
    card.appendChild(nameEl);

    card.addEventListener("click", () => {
      state.selectedTypeId = item.id;
      const mappedSlot = item.matcherSlot && item.matcherSlot[state.mode];
      if (mappedSlot && mappedSlot !== state.anchorGarment) {
        const activeCombo = state.combinations[state.selectedComboIndex];
        if (activeCombo && activeCombo.colors[mappedSlot]) {
          state.anchorColorId = activeCombo.colors[mappedSlot];
        }
        state.anchorGarment = mappedSlot;
        state.selectedComboIndex = 0;
      }
      renderGarmentTypeCards();
      renderClassifierResult();
      renderColorAndPreviewSections();
    });

    dom.classifierChips.appendChild(card);
  });
}

function renderClassifierResult() {
  const item = classifyClothingType(state.selectedTypeId);
  dom.classifierResult.innerHTML = "";
  if (!item) return;

  const head = document.createElement("div");
  head.className = "classifier-result-head";

  const title = document.createElement("h3");
  title.className = "classifier-result-title";
  title.appendChild(createRoleIconSpan(item.layerRole));
  title.appendChild(document.createTextNode(" " + item.name));

  const cat = document.createElement("span");
  cat.className = "muted-note";
  cat.textContent = `${item.category} · ${item.gender}`;

  head.appendChild(title);
  head.appendChild(cat);

  const tags = document.createElement("div");
  tags.className = "classifier-tags";

  [
    { label: "Layer role", value: item.layerRole },
    { label: "Formality", value: item.formality },
    { label: "Seasons", value: item.seasons.join(", ") },
    { label: "Occasions", value: item.occasions.join(", ") }
  ].forEach((t) => {
    const badge = document.createElement("span");
    badge.className = "tag-badge";
    const strong = document.createElement("strong");
    strong.textContent = t.label + ":";
    badge.appendChild(strong);
    badge.appendChild(document.createTextNode(" " + t.value));
    tags.appendChild(badge);
  });

  dom.classifierResult.appendChild(head);
  dom.classifierResult.appendChild(tags);
}

function renderGarmentsSection() {
  renderGarmentTabs();
  renderGarmentTypeCards();
  renderClassifierResult();
}

// ============================================================================
// STICKY SCROLL PALETTE SHOWCASE
// ============================================================================

function activateShowcaseStep(stepIdx) {
  const palette = SHOWCASE_PALETTES[stepIdx] || SHOWCASE_PALETTES[0];
  if (dom.showcaseTop) dom.showcaseTop.style.fill = palette.top;
  if (dom.showcaseBottom) dom.showcaseBottom.style.fill = palette.bottom;
  if (dom.showcaseAccent) dom.showcaseAccent.style.fill = palette.accent;
  if (dom.showcaseActiveLabel) dom.showcaseActiveLabel.textContent = palette.label;

  dom.showcaseStepCards.forEach((card) => {
    card.classList.toggle("is-active", Number(card.getAttribute("data-step-idx")) === stepIdx);
  });
}

function bindStickyPaletteShowcase() {
  if (!dom.showcaseStepCards || !dom.showcaseStepCards.length) return;
  activateShowcaseStep(0);

  dom.showcaseStepCards.forEach((card) => {
    card.addEventListener("click", () => {
      activateShowcaseStep(Number(card.getAttribute("data-step-idx")));
    });
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const idx = Number(entry.target.getAttribute("data-step-idx"));
          activateShowcaseStep(idx);
        }
      });
    }, { rootMargin: "-38% 0px -38% 0px", threshold: 0.1 });

    dom.showcaseStepCards.forEach((card) => observer.observe(card));
  }
}

// ============================================================================
// SECTION 4: LAYERING BUILDER
// ============================================================================

function renderLayersView() {
  const mode = state.mode;
  const layerState = state.layers[mode];

  dom.layerSeasons.innerHTML = "";
  Object.values(SEASON_GUIDANCE).forEach((s) => {
    const active = state.layerSeason === s.id;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "occasion-btn" + (active ? " is-active" : "");
    btn.textContent = s.label;
    btn.setAttribute("aria-pressed", String(active));
    btn.addEventListener("click", () => {
      state.layerSeason = s.id;
      if (s.id === "summer") {
        layerState.base.enabled = true;
        layerState.mid.enabled = false;
        layerState.outer.enabled = false;
        layerState.extra.enabled = false;
      } else if (s.id === "mild") {
        layerState.base.enabled = true;
        layerState.mid.enabled = true;
        layerState.outer.enabled = false;
        layerState.extra.enabled = false;
      } else {
        layerState.base.enabled = true;
        layerState.mid.enabled = true;
        layerState.outer.enabled = true;
        layerState.extra.enabled = true;
      }
      renderLayersView();
    });
    dom.layerSeasons.appendChild(btn);
  });

  dom.layerPresets.innerHTML = "";
  LAYER_PRESETS[mode].forEach((preset) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "preset-btn";
    btn.textContent = preset.name;
    btn.addEventListener("click", () => {
      state.layerSeason = preset.season;
      layerState.base = { enabled: true, ...preset.base };
      layerState.mid = { enabled: true, ...preset.mid };
      layerState.outer = { enabled: true, ...preset.outer };
      layerState.bottom = { ...preset.bottom };
      layerState.extra = { ...preset.extra };
      renderLayersView();
    });
    dom.layerPresets.appendChild(btn);
  });

  dom.layerBuilderControls.innerHTML = "";
  [
    { key: "base", title: "Base layer (inner)" },
    { key: "mid", title: "Mid layer (warmth)" },
    { key: "outer", title: "Outer layer (jacket / coat)" }
  ].forEach((cfg) => {
    const slot = layerState[cfg.key];
    const row = document.createElement("div");
    row.className = "layer-row" + (slot.enabled ? "" : " is-disabled");

    const toggleLabel = document.createElement("label");
    toggleLabel.className = "layer-toggle-label";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = slot.enabled;
    checkbox.addEventListener("change", () => {
      slot.enabled = checkbox.checked;
      renderLayersView();
    });
    const titleSpan = document.createElement("span");
    titleSpan.textContent = cfg.title;
    toggleLabel.appendChild(checkbox);
    toggleLabel.appendChild(titleSpan);
    row.appendChild(toggleLabel);

    const fields = document.createElement("div");
    fields.className = "layer-row-fields";

    const typeOptions = getLayerTypeOptions(mode, cfg.key, state.indianWear);
    if (typeOptions.length > 0 && !typeOptions.some((opt) => opt.id === slot.typeId)) {
      slot.typeId = typeOptions[0].id;
    }

    const typeSelect = document.createElement("select");
    typeSelect.className = "field-select";
    typeSelect.disabled = !slot.enabled;
    typeSelect.setAttribute("aria-label", cfg.title + " type");
    typeOptions.forEach((opt) => {
      const o = document.createElement("option");
      o.value = opt.id;
      o.textContent = opt.name;
      if (opt.id === slot.typeId) o.selected = true;
      typeSelect.appendChild(o);
    });
    typeSelect.addEventListener("change", () => {
      slot.typeId = typeSelect.value;
      renderLayersView();
    });

    const colorSelect = document.createElement("select");
    colorSelect.className = "field-select";
    colorSelect.disabled = !slot.enabled;
    colorSelect.setAttribute("aria-label", cfg.title + " color");
    COLOR_PALETTE.forEach((c) => {
      const o = document.createElement("option");
      o.value = c.id;
      o.textContent = c.name;
      if (c.id === slot.colorId) o.selected = true;
      colorSelect.appendChild(o);
    });
    colorSelect.addEventListener("change", () => {
      slot.colorId = colorSelect.value;
      renderLayersView();
    });

    fields.appendChild(typeSelect);
    fields.appendChild(colorSelect);
    row.appendChild(fields);
    dom.layerBuilderControls.appendChild(row);
  });

  // Extra Winter / 4th visible layer
  const extraRow = document.createElement("div");
  extraRow.className = "layer-row" + (layerState.extra.enabled ? "" : " is-disabled");
  const extraLabel = document.createElement("label");
  extraLabel.className = "layer-toggle-label";
  const extraCheck = document.createElement("input");
  extraCheck.type = "checkbox";
  extraCheck.checked = layerState.extra.enabled;
  extraCheck.addEventListener("change", () => {
    layerState.extra.enabled = extraCheck.checked;
    renderLayersView();
  });
  const extraTitle = document.createElement("span");
  extraTitle.textContent = "Extra layer (scarf / hat)";
  extraLabel.appendChild(extraCheck);
  extraLabel.appendChild(extraTitle);
  extraRow.appendChild(extraLabel);

  const extraColorSel = document.createElement("select");
  extraColorSel.className = "field-select";
  extraColorSel.disabled = !layerState.extra.enabled;
  extraColorSel.setAttribute("aria-label", "Extra scarf color");
  COLOR_PALETTE.forEach((c) => {
    const o = document.createElement("option");
    o.value = c.id;
    o.textContent = c.name;
    if (c.id === layerState.extra.colorId) o.selected = true;
    extraColorSel.appendChild(o);
  });
  extraColorSel.addEventListener("change", () => {
    layerState.extra.colorId = extraColorSel.value;
    renderLayersView();
  });
  extraRow.appendChild(extraColorSel);
  dom.layerBuilderControls.appendChild(extraRow);

  // Bottom color selector
  const bottomRow = document.createElement("div");
  bottomRow.className = "layer-row";
  const bottomLbl = document.createElement("span");
  bottomLbl.className = "layer-toggle-label";
  bottomLbl.textContent = "Bottoms color";
  const bottomSel = document.createElement("select");
  bottomSel.className = "field-select";
  bottomSel.setAttribute("aria-label", "Bottoms color");
  COLOR_PALETTE.forEach((c) => {
    const o = document.createElement("option");
    o.value = c.id;
    o.textContent = c.name;
    if (c.id === layerState.bottom.colorId) o.selected = true;
    bottomSel.appendChild(o);
  });
  bottomSel.addEventListener("change", () => {
    layerState.bottom.colorId = bottomSel.value;
    renderLayersView();
  });
  bottomRow.appendChild(bottomLbl);
  bottomRow.appendChild(bottomSel);
  dom.layerBuilderControls.appendChild(bottomRow);

  const evalResult = evaluateLayerStack({
    gender: mode,
    season: state.layerSeason,
    base: layerState.base,
    mid: layerState.mid,
    outer: layerState.outer,
    extra: layerState.extra
  });

  const isWomen = mode === "women";
  dom.layerSvgMen.classList.toggle("is-hidden", isWomen);
  dom.layerSvgWomen.classList.toggle("is-hidden", !isWomen);
  const activeLayerSvg = isWomen ? dom.layerSvgWomen : dom.layerSvgMen;

  const bottomColor = COLOR_MAP[layerState.bottom.colorId] || COLOR_PALETTE[0];
  const fillLayerGroup = (layerKey, visible, hex) => {
    const g = activeLayerSvg.querySelector(`[data-layer="${layerKey}"]`);
    if (!g) return;
    g.classList.toggle("is-hidden", !visible);
    g.querySelectorAll(".garment-fill").forEach((el) => {
      el.style.fill = hex;
    });
  };

  fillLayerGroup("bottom", true, bottomColor.hex);
  fillLayerGroup("base", layerState.base.enabled, evalResult.resolved.baseColor.hex);
  fillLayerGroup("mid", layerState.mid.enabled, evalResult.resolved.midColor.hex);
  fillLayerGroup("outer", layerState.outer.enabled, evalResult.resolved.outerColor.hex);
  fillLayerGroup("extra", layerState.extra.enabled, evalResult.resolved.extraColor.hex);

  if (isWomen) {
    const isLongCoat = layerState.outer.typeId === "trench-long-coat";
    const leftPanel = document.getElementById("women-outer-left");
    const rightPanel = document.getElementById("women-outer-right");
    if (leftPanel && rightPanel) {
      leftPanel.setAttribute("d", isLongCoat
        ? "M122 86 L144 86 L148 270 L110 270 L118 168 L102 174 L88 118 Z"
        : "M122 86 L144 86 L148 214 L116 214 L118 168 L102 174 L88 118 Z");
      rightPanel.setAttribute("d", isLongCoat
        ? "M198 86 L176 86 L172 270 L210 270 L202 168 L218 174 L232 118 Z"
        : "M198 86 L176 86 L172 214 L204 214 L202 168 L218 174 L232 118 Z");
    }
  }

  dom.layerPreviewSummary.textContent =
    `${evalResult.visibleCount} Visible layer${evalResult.visibleCount === 1 ? "" : "s"} · ${isWomen ? "Women" : "Men"} · ${SEASON_GUIDANCE[state.layerSeason].label}`;
  dom.layerStackBadge.textContent = `${evalResult.stackScore}% · ${evalResult.stackLabel}`;
  dom.layerStackBadge.className = "score-badge " + getScoreClass(evalResult.stackLabel);
  dom.layerStackSummary.textContent = evalResult.stackSummary;

  dom.layerPairScores.innerHTML = "";
  if (evalResult.pairScores.length === 0) {
    dom.layerPairScores.innerHTML = "<p class=\"muted-note\">Enable at least 2 layers to compare pairwise color harmony.</p>";
  } else {
    evalResult.pairScores.forEach((pair) => {
      const card = document.createElement("div");
      card.className = "pair-score-card";
      card.innerHTML = `
        <div class="pair-score-top">
          <div class="pair-swatches">
            <span class="mini-dot" style="background:${pair.innerColor.hex}" aria-hidden="true"></span>
            <span class="mini-dot" style="background:${pair.outerColor.hex}" aria-hidden="true"></span>
            <strong>${pair.pairLabel}</strong>
            <span class="muted-note">(${pair.innerColor.name} + ${pair.outerColor.name})</span>
          </div>
          <span class="score-badge ${getScoreClass(pair.label)}">${pair.score}% · ${pair.label}</span>
        </div>
        <p class="combo-explanation">${pair.reason}</p>
      `;
      dom.layerPairScores.appendChild(card);
    });
  }

  dom.layerRulesList.innerHTML = "";
  evalResult.rules.forEach((rule) => {
    const li = document.createElement("li");
    li.className = "layer-rule-item is-" + rule.status;
    const iconWrap = document.createElement("span");
    iconWrap.className = "rule-icon";
    iconWrap.setAttribute("aria-hidden", "true");
    iconWrap.innerHTML = rule.status === "pass" ? STATIC_ICONS.check : STATIC_ICONS.alert;
    const textSpan = document.createElement("span");
    textSpan.textContent = rule.text;
    li.appendChild(iconWrap);
    li.appendChild(textSpan);
    dom.layerRulesList.appendChild(li);
  });
}

// ============================================================================
// SECTION 5: SCAN A GARMENT
// ============================================================================

function populateScanTypeOptions() {
  const items = getClothingByGender(state.mode, { indianWearOnly: state.indianWear });
  const current = dom.scanTypeSelect.value;
  dom.scanTypeSelect.innerHTML = "";
  items.forEach((item) => {
    const o = document.createElement("option");
    o.value = item.id;
    o.textContent = `${item.name} (${item.layerRole})`;
    if (item.id === current) o.selected = true;
    dom.scanTypeSelect.appendChild(o);
  });
}

function updateScanResultDisplay(analyzed) {
  state.detectedColor = analyzed;
  dom.scanSwatch.style.backgroundColor = analyzed.nearest.hex;
  dom.scanColorName.textContent = analyzed.nearest.name;
  dom.scanColorHex.textContent = `${analyzed.nearest.hex} · Sampled ${analyzed.sampledHex}`;
  dom.scanConfidence.textContent = `${analyzed.confidenceNote} (ΔE ${analyzed.deltaE})`;
  dom.scanColorAdjust.value = analyzed.sampledHex;
}

function renderDominantColors() {
  dom.scanDominantList.innerHTML = "";
  if (!state.dominantColors || state.dominantColors.length === 0) {
    dom.scanDominantList.innerHTML =
      "<p class=\"muted-note\">Freeze the frame or upload a photo to extract up to 3 dominant colors.</p>";
    return;
  }

  state.dominantColors.forEach((col) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dominant-chip";
    btn.innerHTML = `
      <span class="mini-dot" style="background:${col.nearest.hex}" aria-hidden="true"></span>
      <span><strong>${col.nearest.name}</strong> (${col.share}%)</span>
    `;
    btn.addEventListener("click", () => {
      updateScanResultDisplay(col);
    });
    dom.scanDominantList.appendChild(btn);
  });
}

function stopActiveCamera() {
  const wasActiveOrStarting = Boolean(state.cameraStream) ||
    dom.scanStatus.textContent.startsWith("Camera live") ||
    dom.scanStatus.textContent.startsWith("Starting rear camera");
  state.cameraRequestToken += 1;
  stopCameraStream(state.cameraStream, dom.scanVideo);
  state.cameraStream = null;
  state.isFrozen = false;
  dom.btnStartCamera.disabled = false;
  dom.btnFreezeFrame.disabled = true;
  dom.btnFreezeFrame.textContent = "Freeze frame";
  dom.btnStopCamera.disabled = true;
  if (wasActiveOrStarting) {
    dom.scanStatus.textContent = "Camera stopped.";
  }
}

function drawFrameToCanvas(sourceEl, width, height) {
  dom.scanCanvas.width = width;
  dom.scanCanvas.height = height;
  const ctx = dom.scanCanvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(sourceEl, 0, 0, width, height);
  dom.scanCanvas.classList.remove("is-hidden");
  dom.scanVideo.classList.add("is-hidden");
  dom.scanPlaceholder.classList.add("is-hidden");
  state.hasImageSource = true;
}

function bindScanEvents() {
  dom.btnStartCamera.addEventListener("click", async () => {
    dom.scanStatus.textContent = "Starting rear camera...";
    dom.scanSaveFeedback.textContent = "";
    stopActiveCamera();
    const requestToken = state.cameraRequestToken;
    try {
      const stream = await startCameraStream(dom.scanVideo);
      if (requestToken !== state.cameraRequestToken) {
        stopCameraStream(stream, dom.scanVideo);
        return;
      }
      state.cameraStream = stream;
      state.isFrozen = false;
      state.hasImageSource = true;
      dom.scanVideo.classList.remove("is-hidden");
      dom.scanCanvas.classList.add("is-hidden");
      dom.scanPlaceholder.classList.add("is-hidden");
      dom.btnStartCamera.disabled = true;
      dom.btnFreezeFrame.disabled = false;
      dom.btnStopCamera.disabled = false;
      dom.scanStatus.textContent = "Camera live. Point center reticle at cloth and tap to sample, or press Freeze frame.";
    } catch (err) {
      if (requestToken !== state.cameraRequestToken) return;
      dom.scanStatus.textContent = err.message;
    }
  });

  dom.btnFreezeFrame.addEventListener("click", () => {
    if (!state.cameraStream) return;
    if (!state.isFrozen) {
      if (!dom.scanVideo.videoWidth || !dom.scanVideo.videoHeight) {
        dom.scanStatus.textContent = "Camera is still warming up—wait a moment before freezing.";
        return;
      }
      const vw = dom.scanVideo.videoWidth;
      const vh = dom.scanVideo.videoHeight;
      drawFrameToCanvas(dom.scanVideo, vw, vh);
      state.isFrozen = true;
      dom.btnFreezeFrame.textContent = "Resume live";
      const centerSample = sampleRegionColor(dom.scanCanvas, vw, vh, 0.5, 0.5, 30);
      updateScanResultDisplay(centerSample);
      state.dominantColors = extractDominantColors(dom.scanCanvas, vw, vh, 3);
      renderDominantColors();
      dom.scanStatus.textContent = "Frame frozen. Tap any spot on the photo to resample, or pick a dominant color.";
    } else {
      state.isFrozen = false;
      dom.scanCanvas.classList.add("is-hidden");
      dom.scanVideo.classList.remove("is-hidden");
      dom.btnFreezeFrame.textContent = "Freeze frame";
      dom.scanStatus.textContent = "Camera live. Tap anywhere to sample a 30×30 px patch.";
    }
  });

  dom.btnStopCamera.addEventListener("click", () => {
    stopActiveCamera();
    dom.scanStatus.textContent = "Camera stopped.";
  });

  dom.scanFileInput.addEventListener("change", (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    stopActiveCamera();
    dom.scanStatus.textContent = "Analyzing uploaded image on-device...";
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      drawFrameToCanvas(img, img.naturalWidth, img.naturalHeight);
      URL.revokeObjectURL(objectUrl);
      const centerSample = sampleRegionColor(dom.scanCanvas, img.naturalWidth, img.naturalHeight, 0.5, 0.5, 30);
      updateScanResultDisplay(centerSample);
      state.dominantColors = extractDominantColors(dom.scanCanvas, img.naturalWidth, img.naturalHeight, 3);
      renderDominantColors();
      dom.scanStatus.textContent = "Image loaded locally. Tap any spot on the garment to sample, or pick a dominant shade.";
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      dom.scanStatus.textContent = "Could not read that image file. Try a JPG or PNG photo.";
    };
    img.src = objectUrl;
    event.target.value = "";
  });

  dom.scanViewport.addEventListener("click", (event) => {
    if (!state.hasImageSource) return;
    const rect = dom.scanViewport.getBoundingClientRect();
    const normX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const normY = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));

    if (!dom.scanCanvas.classList.contains("is-hidden")) {
      const sample = sampleRegionColor(dom.scanCanvas, dom.scanCanvas.width, dom.scanCanvas.height, normX, normY, 30);
      updateScanResultDisplay(sample);
      dom.scanStatus.textContent = `Sampled tapped region (${sample.nearest.name}).`;
    } else if (state.cameraStream && dom.scanVideo.videoWidth > 0) {
      const sample = sampleRegionColor(dom.scanVideo, dom.scanVideo.videoWidth, dom.scanVideo.videoHeight, normX, normY, 30);
      updateScanResultDisplay(sample);
      dom.scanStatus.textContent = `Sampled live patch (${sample.nearest.name}).`;
    }
  });

  dom.scanColorAdjust.addEventListener("input", (event) => {
    const adjusted = analyzeHexColor(event.target.value);
    updateScanResultDisplay(adjusted);
  });

  dom.btnScanSave.addEventListener("click", () => {
    const typeId = dom.scanTypeSelect.value;
    const typeMeta = classifyClothingType(typeId);
    const { item, items } = addWardrobeItem({
      gender: state.mode,
      typeId,
      typeName: typeMeta ? typeMeta.name : "Garment",
      category: typeMeta ? typeMeta.category : "Base Tops",
      layerRole: typeMeta ? typeMeta.layerRole : "base",
      colorName: state.detectedColor.nearest.name,
      colorId: state.detectedColor.nearest.paletteId,
      hex: state.detectedColor.nearest.hex,
      occasions: typeMeta ? typeMeta.occasions : ["Casual"],
      nickname: dom.scanNickname.value,
      isIndianWear: typeMeta ? typeMeta.isIndianWear : false
    });
    state.wardrobeItems = items;
    dom.scanNickname.value = "";
    dom.scanSaveFeedback.textContent = `Saved "${item.nickname || item.typeName}" (${item.colorName}) to My wardrobe.`;
    renderWardrobeGrid();
  });

  dom.btnScanMatch.addEventListener("click", () => {
    const paletteColor = getClosestPaletteColor(state.detectedColor.nearest.hex);
    const typeMeta = classifyClothingType(dom.scanTypeSelect.value);
    state.anchorColorId = paletteColor.id;
    if (typeMeta) {
      state.selectedTypeId = typeMeta.id;
      if (typeMeta.matcherSlot && typeMeta.matcherSlot[state.mode]) {
        state.anchorGarment = typeMeta.matcherSlot[state.mode];
      }
    }
    state.selectedComboIndex = 0;
    renderColorAndPreviewSections();
    renderGarmentsSection();
    setActiveSection("sec-preview", { scroll: true });
  });
}

// ============================================================================
// SECTION 6: MY WARDROBE
// ============================================================================

function populateWardrobeFormOptions() {
  const items = getClothingByGender(state.mode, { indianWearOnly: state.indianWear });
  dom.wardrobeAddType.innerHTML = "";
  items.forEach((item) => {
    const o = document.createElement("option");
    o.value = item.id;
    o.textContent = `${item.name} (${item.layerRole})`;
    dom.wardrobeAddType.appendChild(o);
  });

  dom.wardrobeAddColor.innerHTML = "";
  NAMED_CLOTHING_COLORS.forEach((c) => {
    const o = document.createElement("option");
    o.value = c.id;
    o.textContent = c.name;
    dom.wardrobeAddColor.appendChild(o);
  });

  const prevColor = dom.wardrobeFilterColor.value || "all";
  dom.wardrobeFilterColor.innerHTML = "<option value=\"all\">All colors</option>";
  COLOR_PALETTE.forEach((c) => {
    const o = document.createElement("option");
    o.value = c.id;
    o.textContent = c.name;
    if (c.id === prevColor) o.selected = true;
    dom.wardrobeFilterColor.appendChild(o);
  });
}

function renderWardrobeGrid() {
  state.wardrobeItems = loadWardrobe();
  const filtered = filterWardrobeItems(state.wardrobeItems, {
    gender: "all",
    layerRole: state.wardrobeFilterRole,
    color: state.wardrobeFilterColor,
    occasion: state.wardrobeFilterOccasion,
    indianWearOnly: state.indianWear
  });

  dom.wardrobeCount.textContent = String(filtered.length);
  dom.wardrobeGrid.innerHTML = "";

  if (filtered.length === 0) {
    dom.wardrobeGrid.innerHTML =
      "<p class=\"muted-note\">No saved items match the current filters. Add an item above or scan a garment.</p>";
    return;
  }

  filtered.forEach((item) => {
    const card = document.createElement("div");
    card.className = "wardrobe-card";

    if (state.editingItemId === item.id) {
      const nickInput = document.createElement("input");
      nickInput.type = "text";
      nickInput.className = "field-input";
      nickInput.value = item.nickname;
      nickInput.placeholder = "Nickname";

      const colorSel = document.createElement("select");
      colorSel.className = "field-select";
      NAMED_CLOTHING_COLORS.forEach((c) => {
        const o = document.createElement("option");
        o.value = c.id;
        o.textContent = c.name;
        if (c.name.toLowerCase() === item.colorName.toLowerCase()) o.selected = true;
        colorSel.appendChild(o);
      });

      const actions = document.createElement("div");
      actions.className = "wardrobe-card-actions";
      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "cta-brand-btn compact-btn";
      saveBtn.textContent = "Save";
      saveBtn.addEventListener("click", () => {
        const chosenCol = NAMED_CLOTHING_COLORS.find((c) => c.id === colorSel.value);
        state.wardrobeItems = updateWardrobeItem(item.id, {
          nickname: nickInput.value.trim(),
          colorName: chosenCol ? chosenCol.name : item.colorName,
          colorId: chosenCol ? chosenCol.paletteId : item.colorId,
          hex: chosenCol ? chosenCol.hex : item.hex
        });
        if (state.completedAnchorItem && state.completedAnchorItem.id === item.id) {
          const updated = state.wardrobeItems.find((i) => i.id === item.id) || null;
          state.completedAnchorItem = updated;
          state.completedOutfitResult = updated
            ? completeOutfitFromItem(updated, state.wardrobeItems, {
                gender: state.mode,
                occasion: state.occasion,
                indianWear: state.indianWear
              })
            : null;
          renderCompletedOutfit();
        }
        state.editingItemId = null;
        if (state.builtOutfitsResult) {
          state.builtOutfitsResult = buildOutfitsFromWardrobe(state.wardrobeItems, {
            gender: state.mode,
            occasion: state.occasion,
            indianWear: state.indianWear
          });
          renderBuiltWardrobeOutfits();
        }
        renderWardrobeGrid();
      });

      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "secondary-btn compact-btn";
      cancelBtn.textContent = "Cancel";
      cancelBtn.addEventListener("click", () => {
        state.editingItemId = null;
        renderWardrobeGrid();
      });

      actions.appendChild(saveBtn);
      actions.appendChild(cancelBtn);
      card.appendChild(nickInput);
      card.appendChild(colorSel);
      card.appendChild(actions);
    } else {
      const head = document.createElement("div");
      head.className = "wardrobe-card-head";

      const swatch = document.createElement("span");
      swatch.className = "garment-btn-swatch";
      swatch.style.backgroundColor = item.hex;
      swatch.setAttribute("aria-hidden", "true");

      const titleWrap = document.createElement("div");
      titleWrap.className = "wardrobe-card-title";
      const titleStrong = document.createElement("strong");
      titleStrong.className = "wardrobe-title-row";
      titleStrong.appendChild(createRoleIconSpan(item.layerRole));
      titleStrong.appendChild(document.createTextNode(item.nickname || item.typeName));
      const subSpan = document.createElement("span");
      subSpan.className = "muted-note";
      subSpan.textContent = `${item.typeName} · ${item.colorName}`;
      titleWrap.appendChild(titleStrong);
      titleWrap.appendChild(subSpan);
      head.appendChild(swatch);
      head.appendChild(titleWrap);

      const tagsDiv = document.createElement("div");
      tagsDiv.className = "classifier-tags";
      const roleTag = document.createElement("span");
      roleTag.className = "tag-badge";
      roleTag.textContent = `Role: ${item.layerRole}`;
      const modeTag = document.createElement("span");
      modeTag.className = "tag-badge";
      modeTag.textContent = `Mode: ${item.gender}`;
      tagsDiv.appendChild(roleTag);
      tagsDiv.appendChild(modeTag);

      card.appendChild(head);
      card.appendChild(tagsDiv);

      const actions = document.createElement("div");
      actions.className = "wardrobe-card-actions";

      const completeBtn = document.createElement("button");
      completeBtn.type = "button";
      completeBtn.className = "secondary-btn compact-btn";
      completeBtn.textContent = "Complete";
      completeBtn.addEventListener("click", () => {
        state.completedAnchorItem = item;
        state.completedOutfitResult = completeOutfitFromItem(item, state.wardrobeItems, {
          gender: state.mode,
          occasion: state.occasion,
          indianWear: state.indianWear
        });
        renderCompletedOutfit();
      });

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "secondary-btn compact-btn";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => {
        state.editingItemId = item.id;
        renderWardrobeGrid();
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "danger-btn compact-btn";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", () => {
        state.wardrobeItems = deleteWardrobeItem(item.id);
        if (state.completedAnchorItem && state.completedAnchorItem.id === item.id) {
          state.completedAnchorItem = null;
          state.completedOutfitResult = null;
          renderCompletedOutfit();
        }
        if (state.builtOutfitsResult) {
          state.builtOutfitsResult = buildOutfitsFromWardrobe(state.wardrobeItems, {
            gender: state.mode,
            occasion: state.occasion,
            indianWear: state.indianWear
          });
          renderBuiltWardrobeOutfits();
        }
        renderWardrobeGrid();
      });

      actions.appendChild(completeBtn);
      actions.appendChild(editBtn);
      actions.appendChild(delBtn);
      card.appendChild(actions);
    }

    dom.wardrobeGrid.appendChild(card);
  });
}

function renderBuiltWardrobeOutfits() {
  dom.wardrobeBuiltOutfits.innerHTML = "";
  const res = state.builtOutfitsResult;
  if (!res) {
    dom.wardrobeBuiltOutfits.innerHTML =
      "<p class=\"muted-note\">Click \"Build outfits\" to generate up to 3 combinations from your saved clothes.</p>";
    return;
  }
  if (!res.ok) {
    const p = document.createElement("p");
    p.className = "muted-note";
    p.textContent = res.message;
    dom.wardrobeBuiltOutfits.appendChild(p);
    return;
  }

  res.outfits.forEach((outfit, idx) => {
    const card = document.createElement("div");
    card.className = "combo-card";

    const header = document.createElement("div");
    header.className = "combo-header";
    const titleWrap = document.createElement("div");
    const titleEl = document.createElement("h4");
    titleEl.className = "combo-title";
    titleEl.style.margin = "0";
    titleEl.textContent = `Wardrobe look ${idx + 1}: ${outfit.title}`;
    const subEl = document.createElement("span");
    subEl.className = "combo-subtitle";
    subEl.textContent = outfit.isLayered ? "Includes layered pieces" : "Single-layer look";
    titleWrap.appendChild(titleEl);
    titleWrap.appendChild(subEl);

    const badge = document.createElement("span");
    badge.className = `score-badge ${getScoreClass(outfit.label)}`;
    badge.textContent = `${outfit.score}% · ${outfit.label}`;
    header.appendChild(titleWrap);
    header.appendChild(badge);

    const ul = document.createElement("ul");
    ul.className = "combo-items";
    outfit.pieces.forEach((p) => {
      const li = document.createElement("li");
      li.className = "combo-item";

      const sw = document.createElement("span");
      sw.className = "combo-item-swatch";
      sw.style.backgroundColor = p.item.hex;
      sw.setAttribute("aria-hidden", "true");

      const topLine = document.createElement("div");
      topLine.className = "combo-item-top";
      const gName = document.createElement("span");
      gName.className = "combo-garment-name";
      gName.textContent = p.slotLabel + ":";
      const cName = document.createElement("span");
      cName.className = "combo-color-name";
      cName.textContent = `${p.item.nickname || p.item.typeName} (${p.item.colorName})`;
      topLine.appendChild(gName);
      topLine.appendChild(cName);

      const exp = document.createElement("p");
      exp.className = "combo-explanation";
      exp.textContent = p.reason;

      li.appendChild(sw);
      li.appendChild(topLine);
      li.appendChild(exp);
      ul.appendChild(li);
    });

    card.appendChild(header);
    card.appendChild(ul);
    dom.wardrobeBuiltOutfits.appendChild(card);
  });
}

function renderCompletedOutfit() {
  dom.wardrobeCompletePanel.innerHTML = "";
  if (!state.completedOutfitResult || !state.completedAnchorItem) {
    dom.wardrobeCompletePanel.innerHTML =
      "<p class=\"muted-note\">Click \"Complete\" on any item in your wardrobe list to generate suggestions.</p>";
    return;
  }

  const res = state.completedOutfitResult;
  const anchor = state.completedAnchorItem;

  const header = document.createElement("div");
  header.className = "combo-header";
  const titleWrap = document.createElement("div");
  const titleEl = document.createElement("h4");
  titleEl.className = "combo-title";
  titleEl.style.margin = "0";
  titleEl.textContent = `Completing: ${anchor.nickname || anchor.typeName} (${anchor.colorName})`;
  const subEl = document.createElement("span");
  subEl.className = "combo-subtitle";
  subEl.textContent = "Matches owned items first, fills gaps with color engine";
  titleWrap.appendChild(titleEl);
  titleWrap.appendChild(subEl);

  const badge = document.createElement("span");
  badge.className = `score-badge ${getScoreClass(res.label)}`;
  badge.textContent = `${res.score}% · ${res.label}`;
  header.appendChild(titleWrap);
  header.appendChild(badge);

  const ul = document.createElement("ul");
  ul.className = "combo-items";
  res.completions.forEach((c) => {
    const li = document.createElement("li");
    li.className = "combo-item";

    const sw = document.createElement("span");
    sw.className = "combo-item-swatch";
    sw.style.backgroundColor = c.hex;
    sw.setAttribute("aria-hidden", "true");

    const topLine = document.createElement("div");
    topLine.className = "combo-item-top";
    const gName = document.createElement("span");
    gName.className = "combo-garment-name";
    gName.textContent = c.garmentLabel + ":";
    const cName = document.createElement("span");
    cName.className = "combo-color-name";
    cName.textContent = `${c.colorName} (${c.itemName})`;
    const tag = document.createElement("span");
    tag.className = "combo-anchor-tag";
    tag.textContent = c.source === "suggested" ? "Suggested" : "Owned";
    topLine.appendChild(gName);
    topLine.appendChild(cName);
    topLine.appendChild(tag);

    const exp = document.createElement("p");
    exp.className = "combo-explanation";
    exp.textContent = c.explanation;

    li.appendChild(sw);
    li.appendChild(topLine);
    li.appendChild(exp);
    ul.appendChild(li);
  });

  dom.wardrobeCompletePanel.appendChild(header);
  dom.wardrobeCompletePanel.appendChild(ul);
}

function renderWardrobeView() {
  populateWardrobeFormOptions();
  renderWardrobeGrid();
  renderBuiltWardrobeOutfits();
  renderCompletedOutfit();
}

function bindWardrobeEvents() {
  dom.wardrobeAddForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const typeId = dom.wardrobeAddType.value;
    const typeMeta = classifyClothingType(typeId);
    const chosenCol = NAMED_CLOTHING_COLORS.find((c) => c.id === dom.wardrobeAddColor.value) || NAMED_CLOTHING_COLORS[0];

    const { items } = addWardrobeItem({
      gender: state.mode,
      typeId,
      typeName: typeMeta ? typeMeta.name : "Garment",
      category: typeMeta ? typeMeta.category : "Base Tops",
      layerRole: typeMeta ? typeMeta.layerRole : "base",
      colorName: chosenCol.name,
      colorId: chosenCol.paletteId,
      hex: chosenCol.hex,
      occasions: typeMeta ? typeMeta.occasions : ["Casual"],
      nickname: dom.wardrobeAddNickname.value,
      isIndianWear: typeMeta ? typeMeta.isIndianWear : false
    });
    state.wardrobeItems = items;
    dom.wardrobeAddNickname.value = "";
    dom.wardrobeStatus.textContent = "Added item to wardrobe.";
    renderWardrobeGrid();
  });

  dom.wardrobeFilterRole.addEventListener("change", () => {
    state.wardrobeFilterRole = dom.wardrobeFilterRole.value;
    renderWardrobeGrid();
  });

  dom.wardrobeFilterColor.addEventListener("change", () => {
    state.wardrobeFilterColor = dom.wardrobeFilterColor.value;
    renderWardrobeGrid();
  });

  dom.wardrobeFilterOccasion.addEventListener("change", () => {
    state.wardrobeFilterOccasion = dom.wardrobeFilterOccasion.value;
    renderWardrobeGrid();
  });

  dom.btnExportWardrobe.addEventListener("click", () => {
    const json = exportWardrobeJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "wardrobo-backup.json";
    link.click();
    URL.revokeObjectURL(url);
    dom.wardrobeStatus.textContent = "Exported wardrobe JSON backup.";
  });

  dom.inputImportWardrobe.addEventListener("change", (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        state.wardrobeItems = importWardrobeJson(String(reader.result), false);
        dom.wardrobeStatus.textContent = `Imported wardrobe (${state.wardrobeItems.length} total items).`;
        renderWardrobeGrid();
      } catch (err) {
        dom.wardrobeStatus.textContent = err.message;
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  });

  dom.btnBuildOutfits.addEventListener("click", () => {
    state.builtOutfitsResult = buildOutfitsFromWardrobe(state.wardrobeItems, {
      gender: state.mode,
      occasion: state.occasion,
      indianWear: state.indianWear
    });
    renderBuiltWardrobeOutfits();
  });
}

// ============================================================================
// SCROLL-SPY NAVIGATION & CAMERA CLEANUP ON SCROLL AWAY
// ============================================================================

const SECTION_IDS = ["sec-color", "sec-garments", "sec-preview", "sec-layers", "sec-scan", "sec-wardrobe"];

function setActiveSection(sectionId, { updateHash = true, scroll = false } = {}) {
  const targetId = SECTION_IDS.includes(sectionId) ? sectionId : "sec-color";

  if (targetId !== "sec-scan" && state.cameraStream) {
    stopActiveCamera();
  }

  SECTION_IDS.forEach((id) => {
    const secEl = document.getElementById(id);
    if (secEl) {
      secEl.classList.toggle("is-active-panel", id === targetId);
    }
  });

  document.querySelectorAll(".nav-section-link, .bottom-nav-link").forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("data-section") === targetId);
  });

  if (updateHash && window.location.hash !== `#${targetId}`) {
    history.replaceState(null, "", `#${targetId}`);
  }

  if (scroll) {
    const shell = document.querySelector(".sections-shell");
    if (shell) shell.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function bindScrollSpy() {
  document.querySelectorAll(".nav-section-link, .bottom-nav-link").forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("data-section");
      if (!targetId) return;
      event.preventDefault();
      setActiveSection(targetId, { scroll: true });
    });
  });

  window.addEventListener("hashchange", () => {
    const hashId = window.location.hash.replace("#", "");
    if (SECTION_IDS.includes(hashId)) {
      setActiveSection(hashId, { updateHash: false, scroll: true });
    }
  });
}

function bindGlobalEvents() {
  // Split Hero tap-to-expand on mobile & instant gender theme switch
  dom.heroPanels.forEach((panel) => {
    panel.addEventListener("click", (event) => {
      if (event.target.closest("[data-jump-target]")) return;
      const panelGender = panel.getAttribute("data-hero-gender");
      if (panelGender) {
        setGenderMode(panelGender);
      }
    });
  });

  dom.heroJumpButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const jumpGender = btn.getAttribute("data-jump-gender");
      const jumpTarget = btn.getAttribute("data-jump-target");
      if (jumpGender) setGenderMode(jumpGender);
      if (jumpTarget) setActiveSection(jumpTarget, { scroll: true });
    });
  });

  dom.modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setGenderMode(btn.getAttribute("data-mode"));
    });
  });

  dom.indianWearToggle.addEventListener("click", () => {
    state.indianWear = !state.indianWear;
    if (state.indianWear) {
      state.garmentTab = "Indian wear";
      state.selectedTypeId = state.mode === "women" ? "saree" : "kurta";
      state.occasion = "Wedding/Festival";
    } else {
      state.garmentTab = "Tops";
      state.selectedTypeId = state.mode === "women" ? "blouse" : "casual-shirt";
    }
    state.selectedComboIndex = 0;
    applyThemeAttributes();
    renderColorAndPreviewSections();
    renderGarmentsSection();
    renderLayersView();
    populateScanTypeOptions();
    renderWardrobeView();
  });

  dom.classifierSearch.addEventListener("input", (event) => {
    state.classifierQuery = event.target.value;
    renderGarmentTypeCards();
  });
}

export function initApp() {
  cacheDom();
  bgController = initContinuousBackground();
  state.mode = loadSavedGender();
  state.anchorGarment = GARMENTS_BY_MODE[state.mode][0].id;
  state.selectedTypeId = state.mode === "women" ? "blouse" : "casual-shirt";
  state.wardrobeItems = loadWardrobe();

  applyThemeAttributes();
  bindGlobalEvents();
  bindScanEvents();
  bindWardrobeEvents();
  bindStickyPaletteShowcase();
  bindScrollSpy();

  const initialHash = window.location.hash.replace("#", "");
  setActiveSection(SECTION_IDS.includes(initialHash) ? initialHash : "sec-color", { updateHash: false });

  renderColorAndPreviewSections();
  renderGarmentsSection();
  renderLayersView();
  populateScanTypeOptions();
  renderDominantColors();
  renderWardrobeView();
}
