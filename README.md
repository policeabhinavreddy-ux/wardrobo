<p align="center">
  <img src="wardrobo-logo.svg" alt="Wardrobo — Know what goes with what." width="260">
</p>

# Wardrobo — *Know what goes with what.*

**Live Demo:** [policeabhinavreddy-ux.github.io/wardrobo](https://policeabhinavreddy-ux.github.io/wardrobo/)

**Wardrobo** is a light-only, responsive, client-side outfit color, layering, and wardrobe studio built with plain HTML, CSS, and JavaScript (ES modules). Everything stays in your browser (`localStorage` and `sessionStorage`)—no backend, no accounts, and no uploaded images or camera frames.

## Screenshots

| Split-Screen Men / Women Hero | Wardrobe & Editorial Sections |
| --- | --- |
| ![Wardrobo split hero](screenshots/hero-split.png) | ![Wardrobo wardrobe section](screenshots/wardrobe-view.png) |

## Color System (`tokens.css`)

| Group | Token | Hex |
| --- | --- | --- |
| **Shared** | `--base` (Cloud Dancer) | `#F0EEE9` |
| **Shared** | `--ink` | `#18202B` |
| **Shared** | `--brand` (primary CTAs) | `#FF6B35` |
| **Shared** | `--cobalt` / `--emerald` / `--gold` | `#0047AB` / `#00A896` / `#F4C542` |
| **Men** | `--m-navy`, `--m-leather`, `--m-cobalt`, `--m-coral`, `--m-egg` | `#0E1527`, `#A3947D`, `#0047AB`, `#EB6147`, `#F7F7F7` |
| **Women** | `--w-plum`, `--w-rose`, `--w-blush`, `--w-lavender`, `--w-lilac` | `#4F3037`, `#B76E79`, `#F2C6C2`, `#9A7BB0`, `#E7D8F1` |
| **Festive** | `--f-fuchsia`, `--f-violet`, `--f-gold`, `--f-emerald` | `#F72585`, `#7209B7`, `#F4C542`, `#00A896` |

## Features

- **Men & Women Split Hero + Persistent Themes**: Full-height split-screen hero with expandable hover/focus/tap shortcuts (`Match colors`, `Build layers`, `Scan a garment`), persistent gender theme selection (`localStorage`), and a sticky `Men | Women` + `Indian wear` header switch.
- **6 Ordered Editorial Sections**:
  1. **Pick a color**: Occasion selector, garment slot selector, and fanned fabric swatch grid with text color names.
  2. **Garments (`clothingData.js`)**: 7 tabs (`Tops`, `Layers`, `Bottoms`, `Footwear`, `Accessories`, `Indian wear`, `Indo-western`) + search filter and cards showing an icon, name, and `layerRole` badge.
  3. **Outfit preview (`colorEngine.js`)**: Live Men/Women SVG figure, HSL harmony wheel, 3 scored outfit combinations, and a pinned sticky 4-step scroll palette showcase.
  4. **Layering builder (`layeringEngine.js`)**: Base/Mid/Outer/Extra stack builder, seasonal guidance, 6 presets, 6 plain-English rule checks, and pair/stack harmony scores.
  5. **Scan a garment (`colorDetect.js`)**: On-device `getUserMedia` camera + file upload fallback, 30×30 px median patch sampling, top-3 dominant colors, and CIE LAB Delta E naming across ~45 colors.
  6. **My wardrobe (`wardrobe.js`)**: `localStorage` CRUD, role/color/occasion filters, JSON export/import backup, **Build outfit from my wardrobe**, and **Complete this outfit**.
- **Scroll Effects & Continuous Light Background (`scroll.css`, `background.css`, `background.js`)**: Cloud Dancer (`#F0EEE9`) always-on layered background with moving woven-fabric texture, 4 drifting color blobs, 2 moving stitched dashed thread lines, and rising inline-SVG fabric motifs (20 on desktop, 10 on mobile) that switch smoothly across Men, Women, and Indian wear themes, plus progressive `@supports (animation-timeline: view())` scroll choreography. Semi-opaque frosted cards (`rgba(255, 255, 255, 0.72)`) keep text sharp and readable.
- **15-Second Animated Intro (`intro.js`, `intro.css`, `figures.js`)**: Plays once per session (`sessionStorage`) on light Cloud Dancer canvas with Wardrobo logo draw-in, 3-figure color-sweeping runway, Base/Mid/Outer layering, Indian wear twirl, `"Mustard #E1AD01"` camera scan, full 8-cast lineup, Web Audio beat (muted by default), `Skip`, `Replay intro`, tab-visibility pause/resume, and `prefers-reduced-motion` support.

## File Structure

```text
wardrobo/
├── index.html          # Light-only shell, inline animated logo, split hero, 6 sections
├── wardrobo-logo.svg   # Brand logo (4 animated W strokes + hanger hook + wordmark)
├── wardrobo-icon.svg   # App icon & favicon
├── tokens.css          # :root palette tokens & fluid clamp() type scale
├── theme-men.css       # Men's Navy/Leather/Cobalt/Coral theme tokens
├── theme-women.css     # Women's Plum/Rose/Blush/Lavender/Lilac theme tokens
├── theme-festive.css   # Festive Indian wear tokens
├── background.css      # Cloud Dancer weave, 4 blobs, 2 moving threads, rising motifs
├── background.js       # Theme-aware floating items (20 desktop / 10 mobile) & tab pause
├── scroll.css          # @supports (animation-timeline: view()) scroll choreography
├── style.css           # Layout, Poppins/DM Sans typography, hero, sections & cards
├── app.js              # ES module bootstrap (ui.js + intro.js)
├── ui.js               # Hero, 6-section flow, 7 garment tabs, scroll-spy & sticky showcase
├── clothingData.js     # Men/Women/Unisex garment database
├── colorEngine.js      # HSL matching & ~45-color CIE LAB Delta E lookup
├── layeringEngine.js   # 3-layer rules, seasonal logic & presets
├── colorDetect.js      # On-device camera/image color sampling & k-means
├── wardrobe.js         # localStorage CRUD, JSON backup & outfit builders
├── figures.js          # Reusable inline SVG figure generator (8+ diverse cast)
├── intro.js            # 15.0s intro timeline & Web Audio beat
├── intro.css           # Intro stage styling
├── screenshots/        # Verified desktop screenshots
├── .github/workflows/  # CI syntax & static asset checks
├── LICENSE             # MIT License
└── README.md           # Documentation, palette, and screenshots
```

## How to Run It

Because Wardrobo uses **ES modules** and **camera access (`getUserMedia`)**, serve the folder over **`http://localhost`** or **`HTTPS`**:

```sh
npx serve .
```

or with Python:

```sh
python -m http.server 4173
```

Then open `http://localhost:4173`.

## How Color Detection, Intro & Background Work

- **Color detection**: Samples a ~30×30 px region on an offscreen `<canvas>`, filters near-pure white glare and near-pure black shadow clipping, takes per-channel medians, extracts up to 3 dominant shades with k-means on frozen frames/photos, and maps RGB → CIE LAB via Delta E distance.
- **15-Second Intro customization**: Edit `TOTAL_DURATION_MS`, `REDUCED_DURATION_MS`, `INTRO_COLORS`, and `TIMING` constants at the top of `intro.js`, or update `CAST_PRESETS` in `figures.js`.
- **Continuous Background customization**: Edit `BG_COUNTS` (`desktop: 20`, `mobile: 10`), `BG_TIMINGS` (`minRiseSec`, `maxRiseSec`), and `BG_THEME_COLORS` (`men`, `women`, `indian`) at the top of `background.js`. Both intro and background animate strictly `transform` and `opacity` and pause automatically when `document.visibilityState === "hidden"` or `prefers-reduced-motion: reduce` is enabled.

## Limitations

- **Lighting affects camera accuracy**: Warm indoor lighting or shadows can shift detected shades; indirect natural daylight works best.
- **Manual garment classification**: Color is sampled automatically, while garment type is chosen manually.
- **Local browser storage**: Wardrobe items and gender preference are stored only in `localStorage` on the current browser; use **Export JSON** for backups.

## License

This project is licensed under the [MIT License](LICENSE).
