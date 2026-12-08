# CAFE360 — Final Responsive Device Report

**Date:** 8 December 2026
**Build:** local production build on the final code (fixes F-1, F-2, F-4, F-5, F-6 included)
**Engines:** WebKit (Safari engine) and Chromium (Chrome and Samsung Internet engine) via Playwright 1.65.1
**Companion documents:** [cafe360-final-complete-project-audit.md](cafe360-final-complete-project-audit.md) · [cafe360-final-functional-test-matrix.md](cafe360-final-functional-test-matrix.md)
**Evidence:** `docs/audit/final-audit/results/` (`crawl-*`, `menu-*`, `langs-*`, `resize-*`, `home-*`) and `docs/audit/final-audit/screenshots/`

> **No physical device was available for this audit.** Every figure below comes from browser emulation of the CSS viewport sizes listed (WebKit for the iPad, Chromium for the Samsung tablet). They are not measurements taken on a real iPad Pro or Galaxy Tab S10 FE+. In particular, the Samsung viewports are the brief's representative simulated values, not the device's measured browser viewport. Section 6 lists what to capture when the devices are available.

---

## 1. Summary

| Item | Result |
|---|---|
| Viewport profiles crawled | **50** (12 priority-device profiles, 17 phone, 10 tablet, 11 laptop and desktop) |
| Engines | 2 (WebKit, Chromium). Every profile was crawled in both |
| Page loads crawled | **500** (5 pages × 50 profiles × 2 engines). Each page was scrolled top to bottom checking horizontal overflow, off-screen controls, console errors, failed requests and broken images |
| Crawl issues | **0** |
| Menu and ordering suite (101–102 checks per run) | 15 profiles on the final build: **1526 / 1526** (§4) |
| 12-language suite | 5 profiles (320, 370, iPad portrait, Samsung 800×1280, Samsung 1280×800), 545 / 545 |
| Continuous resize and orientation | 32 sizes per state × 9 states × 2 engines, 26 / 26 checks |
| Responsive defects found | 1 (F-6: card action links overflowing on narrow phones in long-word languages). **Fixed and verified** |
| Responsive defects open | 1 LOW (I-2: the "N items" line half under the bar after a first-subsection jump) |

---

## 2. Customer-facing iPad Pro 11" (2nd generation), highest priority

**Reference:**
- CSS viewport 834 × 1194 (portrait) and 1194 × 834 (landscape);
- DPR 2;
- Safari.

**Tested with:**
- WebKit at 834×1194 and 1194×834;
- 834×1087 portrait and 1194×760 landscape, as approximate heights with Safari's address and tab bars showing;
- Chromium at the same sizes as a cross-check.

### 2.1 Menu acceptance (portrait)

| Requirement | Result | Evidence |
|---|---|---|
| Minimum three-column layout | **PASS. 3 columns** at 834 px (cards 257 × 294 px) | `menu-webkit-ipad-pro-11-portrait.json` |
| At least one completely visible 3-product row | **PASS.** 2–3 full rows in every sampled position | same |
| Fully visible cards, global header **collapsed** | **8–9** (WebKit 834×1194); **8** with Safari bars (834×1087) | same, `menu-webkit-ipad-pro-11-portrait-safari-bars.json` |
| Fully visible cards, global header **expanded** | **6** (2 full rows), in WebKit and Chromium | same, `menu-chromium-ipad-pro-11-portrait.json` |
| Product image quality | PASS. Responsive `srcset` images, sharp at DPR 2 | `screenshots/menu/webkit-ipad-pro-11-portrait-*.png` |
| Readable names and prices | PASS | same |
| Verified nutrition directly visible | PASS. 29 cards, no estimates | `menu-*.json` |
| Add to Cart and quantity steppers | PASS. Tap areas of 24×24 px or more; 10 rapid taps register 10 | `site.json`, `menu-*.json` |
| Compact sticky navigation | PASS. The bar collapses to 96 px when scrolling and is never covered | `*-03-sticky-scrolled.png` |
| Category and subcategory browsing | PASS. All 8 categories and 18 subcategories | `menu-*.json` |
| Search | PASS. Results match the server, including 5 non-Latin scripts | `menu-*.json` |
| Language selection | PASS. All 12, including Arabic RTL | `langs-webkit-ipad-pro-11-portrait.json` |
| Customisation dialogs | PASS. They fit the screen and keep focus | `*-06-customise-full.png` |
| Usable cart | PASS. A 16-line order keeps the total and the WhatsApp button in view | `*-08-cart-long.png` |

**What "fully visible" means here:** a card counts only if it lies entirely between the bottom of the sticky bar and the bottom of the viewport. Partly visible cards are not counted.

The three sampled moments are:
- *landed:* arrival at `/menu?category=hot-beverages`;
- *scrolled:* 700 px further down;
- *back up:* 250 px back.

**Four columns:** not recommended at 834 px. Each card would shrink to about 190 px wide, and names and nutrition lines would wrap more. The approved three-column layout already shows 2–3 complete rows.

### 2.2 Landscape (1194 × 834)

- 5 columns, cards 216 × 257 px.
- Fully visible cards: 10 on arrival with the bar collapsed, and 2–10 elsewhere depending on where a section ends (at least one full row in every sample).
- The full menu suite passes: 101 / 101.
- The homepage passes 36 / 37. The one failure was a console message from the embedded Google map (`places.googleapis.com` RPC error), which is third-party and intermittent (issue I-4).

### 2.3 Whole site on the iPad profiles

| Page | Portrait (WebKit) | Landscape (WebKit) | Safari-bar heights |
|---|---|---|---|
| Home (loader, carousel, WE ARE, Mood, Bento, footer) | PASS | PASS | PASS |
| Menu | PASS | PASS | PASS |
| Our Story | PASS | PASS | PASS |
| Journal (empty state) | PASS | PASS | PASS |
| Visit Us | PASS | PASS | PASS |

Screenshots of every page section: `screenshots/pages/webkit-ipad-pro-11-*`.

### 2.4 iPad interaction timing (lab)

Measured in Chromium at 834×1194 with 4× CPU slowdown. This approximates a slower device; it is not a measurement on the 2020 iPad Pro. Figures are in the audit report, §19, and in `perf-tablet.json`.

---

## 3. Kitchen-side Samsung Galaxy Tab S10 FE+ (SM-X620), second priority

**Reference:**
- 13.1", 1800 × 2880 physical pixels, 16:10;
- Chrome or Samsung Internet (Chromium engine).

The actual CSS viewport depends on the tablet's display-size setting, so the brief's representative values were simulated in Chromium:

| Simulated viewport | Columns | Card size | Fully visible cards (landed / scrolled / back up) | Menu suite | Crawl (5 pages × 2 engines) |
|---|---|---|---|---|---|
| 800 × 1280 portrait | 3 | 247 × 284 | 6 / 8 / 9 | 102 / 102 | 0 issues |
| 900 × 1440 portrait | 4 | 206 × 249 | 12 / 10 / 14 | 102 / 102 | 0 issues |
| 1000 × 1600 portrait | 4 | 229 × 269 | 12 / 10 / 14 | 102 / 102 (after F-5) | 0 issues |
| 1125 × 1800 portrait | 5 | 204 × 247 | 14 / 14 / 14 | 102 / 102 | 0 issues |
| 1280 × 800 landscape | 5 | 232 × 271 | 0 / 7 / 5 | 102 / 102 | 0 issues |
| 1440 × 900 landscape | 6 | 215 × 255 | 6 / 8 / 6 | 102 / 102 | 0 issues |
| 1600 × 1000 landscape | 6 | 239 × 277 | 6 / 8 / 6 | 102 / 102 | 0 issues |
| 1800 × 1125 landscape | 6 | 269 × 303 | 6 / 8 / 6 | 102 / 102 | 0 issues |

**Notes:**
- **1280 × 800, 0 cards on arrival.** At this short height, the page title, the expanded site bar and the menu bar fill the first screen when a category is opened from the top of the page. One scroll gives 2 full rows (7 cards). This is expected for the approved page header and is not a defect, but staff on this setting will always scroll once.
- **1000 × 1600 before F-5.** Tapping "Pancakes" or "Protein Shakes", the second-last groups of their categories, scrolled the page to its end and marked the *next* tab, because the end-of-page rule picked the last section on screen. F-5 keeps the tapped tab marked. 102 / 102 after the fix.
- The 12-language suite passes at 800×1280 and 1280×800 (109 / 109 each).
- Samsung Internet itself could not be tested. Chromium is its engine, but browser chrome, text-scaling defaults and its own settings may differ.

---

## 4. Menu suite per profile (final build)

| Engine | Profile | Viewport | Columns | Card (px) | Fully visible: landed / scrolled / back up (header state) | Checks |
|---|---|---|---|---|---|---|
| WebKit | ipad-pro-11-portrait | 834 × 1194 | 3 | 257 × 294 | 9 (collapsed) / 8 (collapsed) / 6 (expanded) | 101 / 101 |
| Chromium | ipad-pro-11-portrait | 834 × 1194 | 3 | 257 × 294 | 6 (expanded) / 6 (collapsed) / 6 (expanded) | 102 / 102 |
| WebKit | ipad-pro-11-portrait-safari-bars | 834 × 1087 | 3 | 257 × 294 | 6 (collapsed) / 8 (collapsed) / 6 (expanded) | 101 / 101 |
| WebKit | ipad-pro-11-landscape | 1194 × 834 | 5 | 216 × 257 | 10 (collapsed) / 2 (collapsed) / 2 (expanded) | 101 / 101 |
| Chromium | samsung-s10fe-800x1280 | 800 × 1280 | 3 | 247 × 284 | 6 (expanded) / 8 (collapsed) / 9 (expanded) | 102 / 102 |
| Chromium | samsung-s10fe-900x1440 | 900 × 1440 | 4 | 206 × 249 | 12 (expanded) / 10 (footer) / 14 (expanded) | 102 / 102 |
| Chromium | samsung-s10fe-1000x1600 | 1000 × 1600 | 4 | 229 × 269 | 12 (expanded) / 10 (footer) / 14 (expanded) | 102 / 102 |
| Chromium | samsung-s10fe-1125x1800 | 1125 × 1800 | 5 | 204 × 247 | 14 (expanded) / 14 (footer) / 14 (expanded) | 102 / 102 |
| Chromium | samsung-s10fe-1280x800 | 1280 × 800 | 5 | 232 × 271 | 0 (expanded) / 7 (collapsed) / 5 (expanded) | 102 / 102 |
| Chromium | samsung-s10fe-1440x900 | 1440 × 900 | 6 | 215 × 255 | 6 (expanded) / 8 (collapsed) / 6 (expanded) | 102 / 102 |
| Chromium | samsung-s10fe-1600x1000 | 1600 × 1000 | 6 | 239 × 277 | 6 (expanded) / 8 (collapsed) / 6 (expanded) | 102 / 102 |
| Chromium | samsung-s10fe-1800x1125 | 1800 × 1125 | 6 | 269 × 303 | 6 (expanded) / 8 (collapsed) / 6 (expanded) | 102 / 102 |
| Chromium | mobile-370 | 370 × 800 | 2 | 164 × 258 | 4 (collapsed) / 2 (collapsed) / 2 (expanded) | 102 / 102 |
| WebKit | iphone-390 | 390 × 844 | 2 | 174 × 268 | 4 (collapsed) / 2 (collapsed) / 2 (expanded) | 101 / 101 |
| Chromium | laptop-1440 | 1440 × 900 | 6 | 215 × 255 | 6 (expanded) / 8 (collapsed) / 6 (expanded) | 102 / 102 |

**Total:** 15 final-build profile results, 1526 / 1526 checks passed. Result files: `results/menu-<engine>-<profile>.json`; screenshots: `screenshots/menu/`.


---

## 5. Other devices

### 5.1 Phones (crawl, both engines, 5 pages each)

| Viewport | Result | | Viewport | Result |
|---|---|---|---|---|
| 320 × 568 | PASS | | 393 × 852 | PASS |
| 320 × 640 | PASS | | 400 × 700 | PASS |
| 360 × 640 | PASS | | 412 × 915 | PASS |
| 360 × 800 | PASS | | 414 × 896 | PASS |
| **370 × 640** | PASS | | 430 × 932 | PASS |
| **370 × 800** | PASS | | 440 × 956 | PASS |
| 375 × 667 | PASS | | 480 × 800 | PASS |
| 375 × 812 | PASS | | 844 × 390 (landscape) | PASS |
| 390 × 844 | PASS | | | |

**370 px (explicit requirement):**
- crawl clean in both engines;
- menu suite 102 / 102 in Chromium: 2 columns, cards 164 × 258, 4 fully visible on arrival;
- homepage suite 37 / 37;
- 12 languages 109 / 109 after F-6;
- touch targets pass.

**Before F-6:** Malayalam overflowed the page by 14 px at 370 px, by 39 px at 320 and by 4 px at 390, and French by 12 px at 320. Italian, Spanish, Japanese and Russian at 320 px pushed the second card link past the card edge without widening the page. Now the second link wraps under the first only when both don't fit. All English, iPad and Samsung layouts are pixel-identical before and after (52 of 60 language-and-width layouts unchanged; the 8 that changed are exactly the overflowing ones). Evidence: `results/fixes/fix-F6-card-links.txt`, `fix-F6-after-*.png`.

**On-screen keyboard** (search field, special instructions): **UNVERIFIED.** Emulation cannot raise a virtual keyboard. The cart panel is `100dvh` tall and the customisation sheet is capped at `92svh`, so both are sized to the visible viewport, and the long-order test confirms the cart footer stays in view. Behaviour with the keyboard open still needs a physical phone and iPad.

### 5.2 Tablets

600×960, 744×1133, 768×1024, 810×1080, 820×1180, 1024×1366, 1032×1376, 960×600, 1366×1024 and 1180×820: **all PASS** (crawl, both engines, 0 issues).

### 5.3 Laptops and desktops

1024×768, 1280×720, 1280×800, 1366×768, 1440×900, 1512×982, 1536×864, 1728×1117, 1920×1080, 2560×1440 and 3440×1440: **all PASS** (crawl, both engines, 0 issues).

- Menu suite at 1440×900: 6 columns.
- Homepage suite at 1440 and 1920: 37 / 37.
- **Short laptops (1280×720, 1366×768):** the menu shows its full bar and tabs, and the first cards start below the fold on arrival. That is expected with the approved page title.
- **Ultrawide (3440×1440):** the wordmark spans the width and the coffee stays centred. See `screenshots/pages/extra-chromium-3440x1440_*.png`.

---

## 6. Continuous resizing and orientation (`resize.mjs`)

Each state below was put through:
- 16 orientation flips and device switches: iPad portrait ↔ landscape, Samsung 800↔1280, 1000↔1600 and 1125↔1800 in both orientations, 370↔800 rotated, 390, 1440, 1024↔768;
- a sweep of 16 widths from 1920 down to 320 and back.

| State | Chromium | WebKit |
|---|---|---|
| Homepage carousel (no overflow, images intact, keys still work afterwards) | PASS | PASS |
| Menu | PASS | PASS |
| Menu with product details open (stays open, inside its card) | PASS | PASS |
| Menu with the customisation dialog open | PASS | PASS |
| Menu with the cart open | PASS | PASS |
| Arabic menu | PASS | PASS |
| Arabic menu with the cart open | PASS | PASS |
| Our Story, Visit Us, Journal | PASS | PASS |

No console errors in either engine. Google Places messages from the third-party map are filtered and reported separately as I-4.

---

## 7. Physical-device measurements still to capture

When the devices are available, open any page, run the snippet below in the browser console (Safari Web Inspector or Chrome remote debugging), and record the values. It reads viewport geometry only; it collects no serial numbers, MAC addresses or other identifiers.

```js
({ ua: navigator.userAgent, innerWidth, innerHeight, screenW: screen.width, screenH: screen.height,
   dpr: devicePixelRatio, vvW: visualViewport?.width, vvH: visualViewport?.height,
   orientation: screen.orientation?.type })
```

| Device | Browser and version | innerWidth × innerHeight | screen | DPR | visualViewport | Orientation |
|---|---|---|---|---|---|---|
| iPad Pro 11" (2nd gen) | *to capture* | | | | | portrait / landscape |
| Galaxy Tab S10 FE+ SM-X620 | *to capture* (Chrome and Samsung Internet) | | | | | portrait / landscape |

Then re-run `node menu.mjs webkit <W>x<H> ipad-real` (or `chromium … samsung-real`) with the measured size, and check on the real devices:
- the on-screen keyboard over search and special instructions;
- smoothness of scrolling and of the homepage animations;
- video playback;
- a real WhatsApp hand-off to the CAFE360 number, in an authorised test only.
