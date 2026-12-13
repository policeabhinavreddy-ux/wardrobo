/**
 * ColorMatch — Clothing Database & Classification Helpers (Phase 1)
 * Pure client-side ES module. Every item defines:
 * id, name, gender (men/women/unisex), category, layerRole, formality, seasons, occasions, emoji.
 */

export const LAYER_ROLES = [
  "base",
  "mid",
  "outer",
  "bottom",
  "footwear",
  "accessory",
  "fullbody"
];

export const FORMALITY_LEVELS = [
  "casual",
  "smart-casual",
  "formal",
  "festive"
];

/**
 * Master catalog of Men, Women, and Unisex clothing types.
 * `matcherSlot` maps each detailed type back to the 5-piece Match engine slot.
 */
export const CLOTHING_ITEMS = [
  // =========================================================================
  // BASE TOPS (Unisex, Men, Women)
  // =========================================================================
  {
    id: "t-shirt",
    name: "T-shirt",
    gender: "unisex",
    category: "Base Tops",
    layerRole: "base",
    formality: "casual",
    seasons: ["summer", "spring", "autumn", "winter"],
    occasions: ["Casual"],
    emoji: "👕",
    matcherSlot: { men: "shirt", women: "top" },
    isIndianWear: false
  },
  {
    id: "polo",
    name: "Polo",
    gender: "men",
    category: "Base Tops",
    layerRole: "base",
    formality: "smart-casual",
    seasons: ["summer", "spring", "autumn"],
    occasions: ["Casual", "Office"],
    emoji: "👕",
    matcherSlot: { men: "shirt" },
    isIndianWear: false
  },
  {
    id: "henley",
    name: "Henley",
    gender: "men",
    category: "Base Tops",
    layerRole: "base",
    formality: "casual",
    seasons: ["spring", "autumn", "winter"],
    occasions: ["Casual"],
    emoji: "👕",
    matcherSlot: { men: "shirt" },
    isIndianWear: false
  },
  {
    id: "casual-shirt",
    name: "Casual shirt",
    gender: "men",
    category: "Base Tops",
    layerRole: "base",
    formality: "smart-casual",
    seasons: ["summer", "spring", "autumn", "winter"],
    occasions: ["Casual", "Office", "Party"],
    emoji: "👔",
    matcherSlot: { men: "shirt" },
    isIndianWear: false
  },
  {
    id: "dress-shirt",
    name: "Dress shirt",
    gender: "men",
    category: "Base Tops",
    layerRole: "base",
    formality: "formal",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Office", "Party", "Wedding/Festival"],
    emoji: "👔",
    matcherSlot: { men: "shirt" },
    isIndianWear: false
  },
  {
    id: "flannel-shirt",
    name: "Flannel shirt",
    gender: "men",
    category: "Base Tops",
    layerRole: "base",
    formality: "casual",
    seasons: ["autumn", "winter"],
    occasions: ["Casual"],
    emoji: "🪵",
    matcherSlot: { men: "shirt" },
    isIndianWear: false
  },
  {
    id: "tank-sleeveless",
    name: "Tank / Sleeveless",
    gender: "men",
    category: "Base Tops",
    layerRole: "base",
    formality: "casual",
    seasons: ["summer"],
    occasions: ["Casual"],
    emoji: "🎽",
    matcherSlot: { men: "shirt" },
    isIndianWear: false
  },
  {
    id: "kurta",
    name: "Kurta",
    gender: "men",
    category: "Base Tops",
    layerRole: "base",
    formality: "festive",
    seasons: ["summer", "spring", "autumn", "winter"],
    occasions: ["Casual", "Wedding/Festival"],
    emoji: "🪔",
    matcherSlot: { men: "shirt" },
    isIndianWear: true
  },
  {
    id: "short-kurta",
    name: "Short kurta",
    gender: "men",
    category: "Base Tops",
    layerRole: "base",
    formality: "smart-casual",
    seasons: ["summer", "spring", "autumn"],
    occasions: ["Casual", "Wedding/Festival"],
    emoji: "🪔",
    matcherSlot: { men: "shirt" },
    isIndianWear: true
  },
  {
    id: "blouse",
    name: "Blouse",
    gender: "women",
    category: "Base Tops",
    layerRole: "base",
    formality: "smart-casual",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Office", "Party", "Wedding/Festival"],
    emoji: "👚",
    matcherSlot: { women: "top" },
    isIndianWear: false
  },
  {
    id: "women-shirt",
    name: "Shirt",
    gender: "women",
    category: "Base Tops",
    layerRole: "base",
    formality: "smart-casual",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Casual", "Office"],
    emoji: "👔",
    matcherSlot: { women: "top" },
    isIndianWear: false
  },
  {
    id: "crop-top",
    name: "Crop top",
    gender: "women",
    category: "Base Tops",
    layerRole: "base",
    formality: "casual",
    seasons: ["summer", "spring"],
    occasions: ["Casual", "Party"],
    emoji: "👚",
    matcherSlot: { women: "top" },
    isIndianWear: false
  },
  {
    id: "camisole",
    name: "Camisole",
    gender: "women",
    category: "Base Tops",
    layerRole: "base",
    formality: "casual",
    seasons: ["summer", "spring", "autumn"],
    occasions: ["Casual", "Party"],
    emoji: "🎽",
    matcherSlot: { women: "top" },
    isIndianWear: false
  },
  {
    id: "tank",
    name: "Tank",
    gender: "women",
    category: "Base Tops",
    layerRole: "base",
    formality: "casual",
    seasons: ["summer", "spring"],
    occasions: ["Casual"],
    emoji: "🎽",
    matcherSlot: { women: "top" },
    isIndianWear: false
  },
  {
    id: "tunic",
    name: "Tunic",
    gender: "women",
    category: "Base Tops",
    layerRole: "base",
    formality: "smart-casual",
    seasons: ["summer", "spring", "autumn"],
    occasions: ["Casual", "Office"],
    emoji: "👚",
    matcherSlot: { women: "top" },
    isIndianWear: false
  },
  {
    id: "kurti-kurta",
    name: "Kurti / Kurta",
    gender: "women",
    category: "Base Tops",
    layerRole: "base",
    formality: "smart-casual",
    seasons: ["summer", "spring", "autumn", "winter"],
    occasions: ["Casual", "Office", "Wedding/Festival"],
    emoji: "🪔",
    matcherSlot: { women: "top" },
    isIndianWear: true
  },
  {
    id: "bodysuit",
    name: "Bodysuit",
    gender: "women",
    category: "Base Tops",
    layerRole: "base",
    formality: "smart-casual",
    seasons: ["spring", "autumn", "winter"],
    occasions: ["Casual", "Party"],
    emoji: "🩱",
    matcherSlot: { women: "top" },
    isIndianWear: false
  },

  // =========================================================================
  // DRESSES (Women fullbody)
  // =========================================================================
  {
    id: "mini-dress",
    name: "Mini dress",
    gender: "women",
    category: "Dresses",
    layerRole: "fullbody",
    formality: "casual",
    seasons: ["summer", "spring"],
    occasions: ["Casual", "Party"],
    emoji: "👗",
    matcherSlot: { women: "top" },
    isIndianWear: false
  },
  {
    id: "midi-dress",
    name: "Midi dress",
    gender: "women",
    category: "Dresses",
    layerRole: "fullbody",
    formality: "smart-casual",
    seasons: ["spring", "summer", "autumn"],
    occasions: ["Casual", "Office", "Party"],
    emoji: "👗",
    matcherSlot: { women: "top" },
    isIndianWear: false
  },
  {
    id: "maxi-dress",
    name: "Maxi dress",
    gender: "women",
    category: "Dresses",
    layerRole: "fullbody",
    formality: "smart-casual",
    seasons: ["summer", "spring"],
    occasions: ["Casual", "Party", "Wedding/Festival"],
    emoji: "👗",
    matcherSlot: { women: "top" },
    isIndianWear: false
  },
  {
    id: "a-line-dress",
    name: "A-line dress",
    gender: "women",
    category: "Dresses",
    layerRole: "fullbody",
    formality: "smart-casual",
    seasons: ["spring", "summer", "autumn"],
    occasions: ["Casual", "Office", "Party"],
    emoji: "👗",
    matcherSlot: { women: "top" },
    isIndianWear: false
  },
  {
    id: "wrap-dress",
    name: "Wrap dress",
    gender: "women",
    category: "Dresses",
    layerRole: "fullbody",
    formality: "smart-casual",
    seasons: ["spring", "summer", "autumn"],
    occasions: ["Office", "Party", "Casual"],
    emoji: "👗",
    matcherSlot: { women: "top" },
    isIndianWear: false
  },
  {
    id: "bodycon-dress",
    name: "Bodycon dress",
    gender: "women",
    category: "Dresses",
    layerRole: "fullbody",
    formality: "smart-casual",
    seasons: ["spring", "autumn", "winter"],
    occasions: ["Party"],
    emoji: "👗",
    matcherSlot: { women: "top" },
    isIndianWear: false
  },
  {
    id: "shirt-dress",
    name: "Shirt dress",
    gender: "women",
    category: "Dresses",
    layerRole: "fullbody",
    formality: "smart-casual",
    seasons: ["spring", "summer", "autumn"],
    occasions: ["Casual", "Office"],
    emoji: "👗",
    matcherSlot: { women: "top" },
    isIndianWear: false
  },

  // =========================================================================
  // MID LAYERS (Men, Women, Unisex)
  // =========================================================================
  {
    id: "pullover-sweater",
    name: "Pullover / Sweater",
    gender: "men",
    category: "Mid Layers",
    layerRole: "mid",
    formality: "smart-casual",
    seasons: ["autumn", "winter"],
    occasions: ["Casual", "Office"],
    emoji: "🧶",
    matcherSlot: { men: "shirt" },
    isIndianWear: false
  },
  {
    id: "sweater",
    name: "Sweater",
    gender: "women",
    category: "Mid Layers",
    layerRole: "mid",
    formality: "smart-casual",
    seasons: ["autumn", "winter"],
    occasions: ["Casual", "Office"],
    emoji: "🧶",
    matcherSlot: { women: "top" },
    isIndianWear: false
  },
  {
    id: "cardigan",
    name: "Cardigan",
    gender: "unisex",
    category: "Mid Layers",
    layerRole: "mid",
    formality: "smart-casual",
    seasons: ["spring", "autumn", "winter"],
    occasions: ["Casual", "Office"],
    emoji: "🧶",
    matcherSlot: { men: "shirt", women: "top" },
    isIndianWear: false
  },
  {
    id: "sweatshirt",
    name: "Sweatshirt",
    gender: "unisex",
    category: "Mid Layers",
    layerRole: "mid",
    formality: "casual",
    seasons: ["autumn", "winter"],
    occasions: ["Casual"],
    emoji: "🧥",
    matcherSlot: { men: "shirt", women: "top" },
    isIndianWear: false
  },
  {
    id: "hoodie",
    name: "Hoodie",
    gender: "unisex",
    category: "Mid Layers",
    layerRole: "mid",
    formality: "casual",
    seasons: ["autumn", "winter"],
    occasions: ["Casual"],
    emoji: "🧥",
    matcherSlot: { men: "shirt", women: "top" },
    isIndianWear: false
  },
  {
    id: "vest-waistcoat",
    name: "Vest / Waistcoat",
    gender: "men",
    category: "Mid Layers",
    layerRole: "mid",
    formality: "formal",
    seasons: ["spring", "autumn", "winter"],
    occasions: ["Office", "Wedding/Festival", "Party"],
    emoji: "🦺",
    matcherSlot: { men: "shirt" },
    isIndianWear: false
  },
  {
    id: "vest",
    name: "Vest",
    gender: "women",
    category: "Mid Layers",
    layerRole: "mid",
    formality: "smart-casual",
    seasons: ["spring", "autumn", "winter"],
    occasions: ["Casual", "Office"],
    emoji: "🦺",
    matcherSlot: { women: "top" },
    isIndianWear: false
  },
  {
    id: "nehru-jacket",
    name: "Nehru jacket",
    gender: "men",
    category: "Mid Layers",
    layerRole: "mid",
    formality: "festive",
    seasons: ["spring", "autumn", "winter"],
    occasions: ["Wedding/Festival", "Party"],
    emoji: "🪔",
    matcherSlot: { men: "shirt" },
    isIndianWear: true
  },
  {
    id: "shrug",
    name: "Shrug",
    gender: "women",
    category: "Mid Layers",
    layerRole: "mid",
    formality: "casual",
    seasons: ["spring", "summer", "autumn"],
    occasions: ["Casual", "Party"],
    emoji: "🧥",
    matcherSlot: { women: "top" },
    isIndianWear: false
  },
  {
    id: "dupatta-stole",
    name: "Dupatta / Stole",
    gender: "women",
    category: "Mid Layers",
    layerRole: "mid",
    formality: "festive",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Casual", "Office", "Wedding/Festival"],
    emoji: "🧣",
    matcherSlot: { women: "dupatta/scarf" },
    isIndianWear: true
  },

  // =========================================================================
  // OUTER LAYERS (Men, Women, Unisex)
  // =========================================================================
  {
    id: "blazer",
    name: "Blazer",
    gender: "unisex",
    category: "Outer Layers",
    layerRole: "outer",
    formality: "smart-casual",
    seasons: ["spring", "autumn", "winter"],
    occasions: ["Office", "Party", "Casual"],
    emoji: "🧥",
    matcherSlot: { men: "shirt", women: "top" },
    isIndianWear: false
  },
  {
    id: "suit-jacket",
    name: "Suit jacket",
    gender: "men",
    category: "Outer Layers",
    layerRole: "outer",
    formality: "formal",
    seasons: ["spring", "autumn", "winter"],
    occasions: ["Office", "Party", "Wedding/Festival"],
    emoji: "🤵",
    matcherSlot: { men: "shirt" },
    isIndianWear: false
  },
  {
    id: "denim-jacket",
    name: "Denim jacket",
    gender: "unisex",
    category: "Outer Layers",
    layerRole: "outer",
    formality: "casual",
    seasons: ["spring", "autumn"],
    occasions: ["Casual"],
    emoji: "🧥",
    matcherSlot: { men: "shirt", women: "top" },
    isIndianWear: false
  },
  {
    id: "bomber",
    name: "Bomber",
    gender: "men",
    category: "Outer Layers",
    layerRole: "outer",
    formality: "casual",
    seasons: ["spring", "autumn", "winter"],
    occasions: ["Casual", "Party"],
    emoji: "🧥",
    matcherSlot: { men: "shirt" },
    isIndianWear: false
  },
  {
    id: "leather-jacket",
    name: "Leather jacket",
    gender: "unisex",
    category: "Outer Layers",
    layerRole: "outer",
    formality: "smart-casual",
    seasons: ["autumn", "winter"],
    occasions: ["Casual", "Party"],
    emoji: "🧥",
    matcherSlot: { men: "shirt", women: "top" },
    isIndianWear: false
  },
  {
    id: "shacket-overshirt",
    name: "Shacket / Overshirt",
    gender: "men",
    category: "Outer Layers",
    layerRole: "outer",
    formality: "casual",
    seasons: ["spring", "autumn"],
    occasions: ["Casual"],
    emoji: "🧥",
    matcherSlot: { men: "shirt" },
    isIndianWear: false
  },
  {
    id: "windbreaker",
    name: "Windbreaker",
    gender: "men",
    category: "Outer Layers",
    layerRole: "outer",
    formality: "casual",
    seasons: ["spring", "autumn"],
    occasions: ["Casual"],
    emoji: "🌬️",
    matcherSlot: { men: "shirt" },
    isIndianWear: false
  },
  {
    id: "puffer",
    name: "Puffer",
    gender: "unisex",
    category: "Outer Layers",
    layerRole: "outer",
    formality: "casual",
    seasons: ["winter"],
    occasions: ["Casual"],
    emoji: "🧥",
    matcherSlot: { men: "shirt", women: "top" },
    isIndianWear: false
  },
  {
    id: "trench-overcoat",
    name: "Trench / Overcoat",
    gender: "men",
    category: "Outer Layers",
    layerRole: "outer",
    formality: "formal",
    seasons: ["autumn", "winter"],
    occasions: ["Office", "Party"],
    emoji: "🧥",
    matcherSlot: { men: "shirt" },
    isIndianWear: false
  },
  {
    id: "trench-long-coat",
    name: "Trench / Long coat",
    gender: "women",
    category: "Outer Layers",
    layerRole: "outer",
    formality: "smart-casual",
    seasons: ["autumn", "winter"],
    occasions: ["Office", "Party", "Casual"],
    emoji: "🧥",
    matcherSlot: { women: "top" },
    isIndianWear: false
  },
  {
    id: "bandhgala",
    name: "Bandhgala",
    gender: "men",
    category: "Outer Layers",
    layerRole: "outer",
    formality: "festive",
    seasons: ["autumn", "winter"],
    occasions: ["Wedding/Festival", "Party", "Office"],
    emoji: "🪔",
    matcherSlot: { men: "shirt" },
    isIndianWear: true
  },
  {
    id: "sherwani",
    name: "Sherwani",
    gender: "men",
    category: "Outer Layers",
    layerRole: "outer",
    formality: "festive",
    seasons: ["autumn", "winter"],
    occasions: ["Wedding/Festival"],
    emoji: "👑",
    matcherSlot: { men: "shirt" },
    isIndianWear: true
  },
  {
    id: "ethnic-jacket",
    name: "Ethnic jacket",
    gender: "women",
    category: "Outer Layers",
    layerRole: "outer",
    formality: "festive",
    seasons: ["spring", "autumn", "winter"],
    occasions: ["Wedding/Festival", "Party"],
    emoji: "🪔",
    matcherSlot: { women: "top" },
    isIndianWear: true
  },

  // =========================================================================
  // BOTTOMS (Men, Women, Unisex)
  // =========================================================================
  {
    id: "jeans",
    name: "Jeans",
    gender: "unisex",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "casual",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Casual", "Party"],
    emoji: "👖",
    matcherSlot: { men: "trousers", women: "bottoms" },
    isIndianWear: false
  },
  {
    id: "chinos",
    name: "Chinos",
    gender: "men",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "smart-casual",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Casual", "Office"],
    emoji: "👖",
    matcherSlot: { men: "trousers" },
    isIndianWear: false
  },
  {
    id: "dress-trousers",
    name: "Dress trousers",
    gender: "men",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "formal",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Office", "Party", "Wedding/Festival"],
    emoji: "👖",
    matcherSlot: { men: "trousers" },
    isIndianWear: false
  },
  {
    id: "cargo-pants",
    name: "Cargo pants",
    gender: "men",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "casual",
    seasons: ["spring", "summer", "autumn"],
    occasions: ["Casual"],
    emoji: "👖",
    matcherSlot: { men: "trousers" },
    isIndianWear: false
  },
  {
    id: "joggers-track-pants",
    name: "Joggers / Track pants",
    gender: "men",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "casual",
    seasons: ["spring", "autumn", "winter"],
    occasions: ["Casual"],
    emoji: "🏃",
    matcherSlot: { men: "trousers" },
    isIndianWear: false
  },
  {
    id: "shorts",
    name: "Shorts",
    gender: "unisex",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "casual",
    seasons: ["summer", "spring"],
    occasions: ["Casual"],
    emoji: "🩳",
    matcherSlot: { men: "trousers", women: "bottoms" },
    isIndianWear: false
  },
  {
    id: "pyjama-churidar",
    name: "Pyjama / Churidar",
    gender: "men",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "festive",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Casual", "Wedding/Festival"],
    emoji: "🪔",
    matcherSlot: { men: "trousers" },
    isIndianWear: true
  },
  {
    id: "dhoti",
    name: "Dhoti",
    gender: "men",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "festive",
    seasons: ["summer", "spring", "autumn"],
    occasions: ["Wedding/Festival"],
    emoji: "🪔",
    matcherSlot: { men: "trousers" },
    isIndianWear: true
  },
  {
    id: "women-trousers",
    name: "Trousers",
    gender: "women",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "smart-casual",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Office", "Casual", "Party"],
    emoji: "👖",
    matcherSlot: { women: "bottoms" },
    isIndianWear: false
  },
  {
    id: "leggings",
    name: "Leggings",
    gender: "women",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "casual",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Casual", "Office"],
    emoji: "👖",
    matcherSlot: { women: "bottoms" },
    isIndianWear: false
  },
  {
    id: "palazzo",
    name: "Palazzo",
    gender: "women",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "smart-casual",
    seasons: ["summer", "spring"],
    occasions: ["Casual", "Wedding/Festival"],
    emoji: "👖",
    matcherSlot: { women: "bottoms" },
    isIndianWear: true
  },
  {
    id: "culottes",
    name: "Culottes",
    gender: "women",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "smart-casual",
    seasons: ["summer", "spring", "autumn"],
    occasions: ["Casual", "Office"],
    emoji: "👖",
    matcherSlot: { women: "bottoms" },
    isIndianWear: false
  },
  {
    id: "mini-skirt",
    name: "Skirt — Mini",
    gender: "women",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "casual",
    seasons: ["summer", "spring"],
    occasions: ["Casual", "Party"],
    emoji: "👗",
    matcherSlot: { women: "bottoms" },
    isIndianWear: false
  },
  {
    id: "midi-skirt",
    name: "Skirt — Midi",
    gender: "women",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "smart-casual",
    seasons: ["spring", "summer", "autumn"],
    occasions: ["Casual", "Office", "Party"],
    emoji: "👗",
    matcherSlot: { women: "bottoms" },
    isIndianWear: false
  },
  {
    id: "maxi-skirt",
    name: "Skirt — Maxi",
    gender: "women",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "smart-casual",
    seasons: ["summer", "spring"],
    occasions: ["Casual", "Wedding/Festival"],
    emoji: "👗",
    matcherSlot: { women: "bottoms" },
    isIndianWear: false
  },
  {
    id: "pencil-skirt",
    name: "Skirt — Pencil",
    gender: "women",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "formal",
    seasons: ["spring", "autumn", "winter"],
    occasions: ["Office", "Party"],
    emoji: "👗",
    matcherSlot: { women: "bottoms" },
    isIndianWear: false
  },
  {
    id: "a-line-skirt",
    name: "Skirt — A-line",
    gender: "women",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "smart-casual",
    seasons: ["spring", "summer", "autumn"],
    occasions: ["Casual", "Office", "Party"],
    emoji: "👗",
    matcherSlot: { women: "bottoms" },
    isIndianWear: false
  },
  {
    id: "salwar",
    name: "Salwar",
    gender: "women",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "smart-casual",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Casual", "Wedding/Festival"],
    emoji: "🪔",
    matcherSlot: { women: "bottoms" },
    isIndianWear: true
  },
  {
    id: "churidar",
    name: "Churidar",
    gender: "women",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "smart-casual",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Casual", "Office", "Wedding/Festival"],
    emoji: "🪔",
    matcherSlot: { women: "bottoms" },
    isIndianWear: true
  },
  {
    id: "sharara",
    name: "Sharara",
    gender: "women",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "festive",
    seasons: ["spring", "autumn", "winter"],
    occasions: ["Wedding/Festival", "Party"],
    emoji: "✨",
    matcherSlot: { women: "bottoms" },
    isIndianWear: true
  },
  {
    id: "gharara",
    name: "Gharara",
    gender: "women",
    category: "Bottoms",
    layerRole: "bottom",
    formality: "festive",
    seasons: ["spring", "autumn", "winter"],
    occasions: ["Wedding/Festival"],
    emoji: "✨",
    matcherSlot: { women: "bottoms" },
    isIndianWear: true
  },

  // =========================================================================
  // ETHNIC & INDO-WESTERN (Women fullbody)
  // =========================================================================
  {
    id: "saree",
    name: "Saree",
    gender: "women",
    category: "Ethnic",
    layerRole: "fullbody",
    formality: "festive",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Office", "Party", "Wedding/Festival"],
    emoji: "🥻",
    matcherSlot: { women: "top" },
    isIndianWear: true
  },
  {
    id: "lehenga-choli",
    name: "Lehenga choli",
    gender: "women",
    category: "Ethnic",
    layerRole: "fullbody",
    formality: "festive",
    seasons: ["autumn", "winter", "spring"],
    occasions: ["Wedding/Festival"],
    emoji: "✨",
    matcherSlot: { women: "bottoms" },
    isIndianWear: true
  },
  {
    id: "salwar-kameez",
    name: "Salwar kameez",
    gender: "women",
    category: "Ethnic",
    layerRole: "fullbody",
    formality: "smart-casual",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Casual", "Office", "Wedding/Festival"],
    emoji: "🪔",
    matcherSlot: { women: "top" },
    isIndianWear: true
  },
  {
    id: "anarkali",
    name: "Anarkali",
    gender: "women",
    category: "Ethnic",
    layerRole: "fullbody",
    formality: "festive",
    seasons: ["autumn", "winter", "spring"],
    occasions: ["Party", "Wedding/Festival"],
    emoji: "💃",
    matcherSlot: { women: "top" },
    isIndianWear: true
  },
  {
    id: "kurta-set",
    name: "Kurta set",
    gender: "women",
    category: "Ethnic",
    layerRole: "fullbody",
    formality: "smart-casual",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Casual", "Office", "Wedding/Festival"],
    emoji: "🪔",
    matcherSlot: { women: "top" },
    isIndianWear: true
  },
  {
    id: "sharara-set",
    name: "Sharara set",
    gender: "women",
    category: "Ethnic",
    layerRole: "fullbody",
    formality: "festive",
    seasons: ["autumn", "winter", "spring"],
    occasions: ["Wedding/Festival", "Party"],
    emoji: "✨",
    matcherSlot: { women: "top" },
    isIndianWear: true
  },
  {
    id: "half-saree",
    name: "Half-saree",
    gender: "women",
    category: "Ethnic",
    layerRole: "fullbody",
    formality: "festive",
    seasons: ["spring", "summer", "autumn"],
    occasions: ["Wedding/Festival"],
    emoji: "🥻",
    matcherSlot: { women: "dupatta/scarf" },
    isIndianWear: true
  },
  {
    id: "ethnic-gown",
    name: "Ethnic gown",
    gender: "women",
    category: "Ethnic",
    layerRole: "fullbody",
    formality: "festive",
    seasons: ["autumn", "winter", "spring"],
    occasions: ["Party", "Wedding/Festival"],
    emoji: "👗",
    matcherSlot: { women: "top" },
    isIndianWear: true
  },
  {
    id: "crop-top-lehenga",
    name: "Crop top with lehenga skirt",
    gender: "women",
    category: "Indo-western",
    layerRole: "fullbody",
    formality: "festive",
    seasons: ["spring", "autumn", "winter"],
    occasions: ["Party", "Wedding/Festival"],
    emoji: "✨",
    matcherSlot: { women: "top" },
    isIndianWear: true
  },
  {
    id: "kurta-with-jeans",
    name: "Kurta with jeans",
    gender: "women",
    category: "Indo-western",
    layerRole: "fullbody",
    formality: "casual",
    seasons: ["spring", "summer", "autumn"],
    occasions: ["Casual", "Office"],
    emoji: "🪔",
    matcherSlot: { women: "top" },
    isIndianWear: true
  },
  {
    id: "dhoti-pants-jacket",
    name: "Dhoti pants with jacket",
    gender: "women",
    category: "Indo-western",
    layerRole: "fullbody",
    formality: "festive",
    seasons: ["spring", "autumn", "winter"],
    occasions: ["Party", "Wedding/Festival"],
    emoji: "✨",
    matcherSlot: { women: "bottoms" },
    isIndianWear: true
  },

  // =========================================================================
  // FOOTWEAR (Men, Women, Unisex)
  // =========================================================================
  {
    id: "sneakers",
    name: "Sneakers",
    gender: "unisex",
    category: "Footwear",
    layerRole: "footwear",
    formality: "casual",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Casual"],
    emoji: "👟",
    matcherSlot: { men: "shoes", women: "footwear" },
    isIndianWear: false
  },
  {
    id: "formal-shoes",
    name: "Formal shoes",
    gender: "men",
    category: "Footwear",
    layerRole: "footwear",
    formality: "formal",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Office", "Party", "Wedding/Festival"],
    emoji: "👞",
    matcherSlot: { men: "shoes" },
    isIndianWear: false
  },
  {
    id: "loafers",
    name: "Loafers",
    gender: "men",
    category: "Footwear",
    layerRole: "footwear",
    formality: "smart-casual",
    seasons: ["spring", "summer", "autumn"],
    occasions: ["Casual", "Office", "Party"],
    emoji: "👞",
    matcherSlot: { men: "shoes" },
    isIndianWear: false
  },
  {
    id: "boots",
    name: "Boots",
    gender: "unisex",
    category: "Footwear",
    layerRole: "footwear",
    formality: "smart-casual",
    seasons: ["autumn", "winter"],
    occasions: ["Casual", "Party"],
    emoji: "🥾",
    matcherSlot: { men: "shoes", women: "footwear" },
    isIndianWear: false
  },
  {
    id: "sandals-chappals",
    name: "Sandals / Chappals",
    gender: "men",
    category: "Footwear",
    layerRole: "footwear",
    formality: "casual",
    seasons: ["summer", "spring"],
    occasions: ["Casual", "Wedding/Festival"],
    emoji: "🩴",
    matcherSlot: { men: "shoes" },
    isIndianWear: true
  },
  {
    id: "juttis",
    name: "Juttis",
    gender: "men",
    category: "Footwear",
    layerRole: "footwear",
    formality: "festive",
    seasons: ["spring", "autumn", "winter"],
    occasions: ["Wedding/Festival"],
    emoji: "🥿",
    matcherSlot: { men: "shoes" },
    isIndianWear: true
  },
  {
    id: "heels",
    name: "Heels",
    gender: "women",
    category: "Footwear",
    layerRole: "footwear",
    formality: "formal",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Office", "Party", "Wedding/Festival"],
    emoji: "👠",
    matcherSlot: { women: "footwear" },
    isIndianWear: false
  },
  {
    id: "flats",
    name: "Flats",
    gender: "women",
    category: "Footwear",
    layerRole: "footwear",
    formality: "smart-casual",
    seasons: ["spring", "summer", "autumn"],
    occasions: ["Casual", "Office"],
    emoji: "🥿",
    matcherSlot: { women: "footwear" },
    isIndianWear: false
  },
  {
    id: "sandals",
    name: "Sandals",
    gender: "women",
    category: "Footwear",
    layerRole: "footwear",
    formality: "casual",
    seasons: ["summer", "spring"],
    occasions: ["Casual", "Wedding/Festival"],
    emoji: "👡",
    matcherSlot: { women: "footwear" },
    isIndianWear: false
  },
  {
    id: "juttis-kolhapuris",
    name: "Juttis / Kolhapuris",
    gender: "women",
    category: "Footwear",
    layerRole: "footwear",
    formality: "festive",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Casual", "Wedding/Festival"],
    emoji: "🥿",
    matcherSlot: { women: "footwear" },
    isIndianWear: true
  },

  // =========================================================================
  // ACCESSORIES (Men, Women, Unisex)
  // =========================================================================
  {
    id: "belt",
    name: "Belt",
    gender: "unisex",
    category: "Accessories",
    layerRole: "accessory",
    formality: "smart-casual",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Casual", "Office", "Party"],
    emoji: "〰️",
    matcherSlot: { men: "belt", women: "bag" },
    isIndianWear: false
  },
  {
    id: "watch",
    name: "Watch",
    gender: "unisex",
    category: "Accessories",
    layerRole: "accessory",
    formality: "smart-casual",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Casual", "Office", "Party", "Wedding/Festival"],
    emoji: "⌚",
    matcherSlot: { men: "watch", women: "bag" },
    isIndianWear: false
  },
  {
    id: "tie",
    name: "Tie",
    gender: "men",
    category: "Accessories",
    layerRole: "accessory",
    formality: "formal",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Office", "Wedding/Festival", "Party"],
    emoji: "👔",
    matcherSlot: { men: "watch" },
    isIndianWear: false
  },
  {
    id: "scarf",
    name: "Scarf",
    gender: "men",
    category: "Accessories",
    layerRole: "accessory",
    formality: "casual",
    seasons: ["autumn", "winter"],
    occasions: ["Casual", "Office"],
    emoji: "🧣",
    matcherSlot: { men: "watch" },
    isIndianWear: false
  },
  {
    id: "cap",
    name: "Cap",
    gender: "men",
    category: "Accessories",
    layerRole: "accessory",
    formality: "casual",
    seasons: ["summer", "spring"],
    occasions: ["Casual"],
    emoji: "🧢",
    matcherSlot: { men: "watch" },
    isIndianWear: false
  },
  {
    id: "sunglasses",
    name: "Sunglasses",
    gender: "unisex",
    category: "Accessories",
    layerRole: "accessory",
    formality: "casual",
    seasons: ["summer", "spring"],
    occasions: ["Casual", "Party"],
    emoji: "🕶️",
    matcherSlot: { men: "watch", women: "bag" },
    isIndianWear: false
  },
  {
    id: "stole",
    name: "Stole",
    gender: "men",
    category: "Accessories",
    layerRole: "accessory",
    formality: "festive",
    seasons: ["autumn", "winter", "spring"],
    occasions: ["Wedding/Festival"],
    emoji: "🧣",
    matcherSlot: { men: "watch" },
    isIndianWear: true
  },
  {
    id: "bag",
    name: "Bag",
    gender: "women",
    category: "Accessories",
    layerRole: "accessory",
    formality: "smart-casual",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Casual", "Office", "Party", "Wedding/Festival"],
    emoji: "👜",
    matcherSlot: { women: "bag" },
    isIndianWear: false
  },
  {
    id: "dupatta-scarf",
    name: "Dupatta / Scarf",
    gender: "women",
    category: "Accessories",
    layerRole: "accessory",
    formality: "festive",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Casual", "Office", "Wedding/Festival"],
    emoji: "🧣",
    matcherSlot: { women: "dupatta/scarf" },
    isIndianWear: true
  },
  {
    id: "jewelry",
    name: "Jewelry",
    gender: "women",
    category: "Accessories",
    layerRole: "accessory",
    formality: "festive",
    seasons: ["spring", "summer", "autumn", "winter"],
    occasions: ["Party", "Wedding/Festival", "Casual"],
    emoji: "💍",
    matcherSlot: { women: "bag" },
    isIndianWear: true
  }
];

const ITEM_MAP = Object.fromEntries(CLOTHING_ITEMS.map((item) => [item.id, item]));

/**
 * Return all clothing types applicable to a gender mode ("men" or "women"),
 * including "unisex" items.
 */
export function getClothingByGender(gender, options = {}) {
  const normalized = gender === "women" ? "women" : "men";
  const indianOnly = Boolean(options.indianWearOnly);
  return CLOTHING_ITEMS.filter((item) => {
    const matchesGender = item.gender === normalized || item.gender === "unisex";
    const matchesIndian = !indianOnly || item.isIndianWear;
    return matchesGender && matchesIndian;
  });
}

/**
 * Return ordered distinct category names available for the selected gender.
 */
export function getCategoriesForGender(gender, options = {}) {
  const items = getClothingByGender(gender, options);
  const seen = new Set();
  const categories = [];
  items.forEach((item) => {
    if (!seen.has(item.category)) {
      seen.add(item.category);
      categories.push(item.category);
    }
  });
  return categories;
}

/**
 * Filter clothing items by gender, optional category, and search query.
 */
export function filterClothingItems({ gender = "men", category = "All", query = "", indianWearOnly = false } = {}) {
  const items = getClothingByGender(gender, { indianWearOnly });
  const q = query.trim().toLowerCase();

  return items.filter((item) => {
    const matchesCat = !category || category === "All" || item.category === category;
    if (!matchesCat) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.layerRole.toLowerCase().includes(q) ||
      item.formality.toLowerCase().includes(q)
    );
  });
}

/**
 * Look up a clothing type by ID and return its classification metadata.
 */
export function classifyClothingType(typeId) {
  return ITEM_MAP[typeId] || null;
}
