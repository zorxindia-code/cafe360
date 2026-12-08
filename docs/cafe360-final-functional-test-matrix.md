# CAFE360 — Final Functional Test Matrix

**Date:** 8 December 2026
**Build:** local production build (`next build` + `next start`, port 3399), final build including fixes F-1, F-2, F-4, F-5 and F-6
**Browsers:** Chromium and WebKit (Safari engine) via Playwright 1.65.1, axe-core 4.14.0, Lighthouse 12.8.2
**Companion documents:** [cafe360-final-complete-project-audit.md](cafe360-final-complete-project-audit.md) · [cafe360-final-responsive-device-report.md](cafe360-final-responsive-device-report.md)
**Evidence:** `docs/audit/final-audit/` (scripts, `results/*.json`, `screenshots/`)

Every row below was executed against the running production build unless its result says UNVERIFIED or NOT IMPLEMENTED. Nothing is marked PASS without a test.
No real WhatsApp message was sent: every request to `wa.me` / `whatsapp.com` was intercepted and refused by the test harness.

**Result key:**
- **PASS:** fully tested and working.
- **FAIL:** tested and not working.
- **PARTIAL:** working, with limitations.
- **UNVERIFIED:** could not be tested with the available access.
- **NOT IMPLEMENTED:** referenced or expected, but not present.

---

## 1. Test suites and totals (final build)

| Suite | Script | What it covers | Runs | Result |
|---|---|---|---|---|
| Data integrity | `scripts/data-integrity.mjs` | The source data checked directly: products, categories, prices, options, nutrition, images, cart arithmetic and validation | 1 | 32 / 33. The one failure is the duplicate visible name "Build Your Own", which is a client naming decision. Its order-message impact is fixed by F-1 |
| Locales | `scripts/locales.mjs` | The 11 translation files against English: missing keys, empty strings, placeholders, PRESS'D text | 1 | 0 missing keys, 0 placeholder mismatches, 0 PRESS'D text |
| Site | `scripts/site.mjs` | SEO, server HTML, robots and sitemap, 404s, redirect, API validation, studio protection, links, Visit Us, axe, keyboard, zoom, touch targets | 1 | **71 / 71** |
| Homepage | `scripts/home.mjs` | Loader in all states, carousel, navigation, Mood, bento video, footer, history | 8 profiles | **295 / 296.** One third-party Google Places console message (WebKit landscape). A first run at 1920 under heavy parallel load missed the bento video start; a quiet re-run passed 37 / 37 |
| Menu and ordering | `scripts/menu.mjs` | Browsing, search, sticky bar, card visibility, details, cart, steppers, customisation, variant pricing, WhatsApp, persistence, shared iPad | 15 profiles (final build) | **1526 / 1526**, see §1.1 |
| Languages | `scripts/langs.mjs` | All 12 languages in the browser: raw keys, overflow, clipping, RTL, cart kept | 5 profiles | **545 / 545** |
| Continuous resize | `scripts/resize.mjs` | 32 sizes and orientation flips per state: carousel, menu, details, dialog, cart, Arabic, internal pages | 2 engines | **26 / 26** |
| Crawl | `scripts/crawl.mjs` | 5 pages × 50 viewports × 2 engines, each scrolled top to bottom | 500 page loads | **0 issues** |
| Section regression | `sec-weare / sec-hover / sec-story / sec-bento` (copies of earlier scripts) | WE ARE, icon hover and tap, Our Story values, Bento 360 tile | 11 / 3 / 11 / 8 viewports × 2 engines | **All pass** |
| Tablet performance | `scripts/perf.mjs` | Interaction timing with 4× CPU slowdown, long tasks, heap, listener growth, axe during the loader | 1 | See the audit report §19 |
| Lighthouse | `scripts/lighthouse.sh` | 5 pages × mobile and desktop | 10 | See the audit report §19 |

### 1.1 Menu suite per profile (final build)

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

## 2. Functional matrix

Columns: ID · Feature / test · Expected · Observed · Result · Evidence.

### 2.1 Loading animations

| ID | Test | Expected | Observed | Result | Evidence |
|---|---|---|---|---|---|
| L-01 | First homepage visit in a session | Intro: black screen, degree counter 15° → 360°, the coffee only at the centre, then the landing opens | Counter climbs monotonically (87 values in WebKit iPad). Background pixel rgb(0,0,0). Only `cappuccino-round.webp` sits at the centre. Loader gone in about 3.9–4.9 s | PASS | `home-*.json`, `screenshots/home/*-loader-progress.png` |
| L-02 | Homepage refresh | Loader lifts; coffee first | The intro replays on a homepage refresh, by design (`intro on refresh: true`); the landing shows the coffee | PASS (by design) | `home-*.json` |
| L-03 | In-site navigation back to home | No intro replay, no loader | No loader; coffee first | PASS | `home-*.json` |
| L-04 | Direct open or refresh of /menu, /about, /blog, /visit-us | Compact loader only, never the intro | Compact loader, lifts in about 1.9–2.0 s | PASS | `home-*.json` |
| L-05 | Back and Forward | Never a stuck loader or black screen | Pages shown every time | PASS | `home-*.json` |
| L-06 | Slow 3G | Loader never stuck | Lifts after about 4.9–5.9 s, landing correct | PASS | `screenshots/home/*-stress-slow-3g.png` |
| L-07 | Hero image missing (request aborted) | Loader never stuck | Lifts after about 4.5 s, landing shown | PASS | `*-stress-missing-hero-image.png` |
| L-08 | JavaScript delayed | Loader never stuck | Lifts after about 4.0 s | PASS | `*-stress-late-javascript.png` |
| L-09 | JavaScript disabled | Content readable | Loader gone after 40 ms; full landing rendered from server HTML | PASS | `*-stress-no-javascript.png` |
| L-10 | Reduced motion | Loader never stuck, motion reduced | Lifts after about 3.8 s | PASS | `*-stress-reduced-motion.png` |
| L-11 | Loader accessibility (earlier axe "region" finding) | No violation while the loader shows | axe while `html[data-loading]` is set: `region` (moderate) on `.loader`, still present | PARTIAL | `perf-tablet.json` → `axeDuringLoader`; issue I-14 |

### 2.2 Landing hero carousel

| ID | Test | Expected | Observed | Result | Evidence |
|---|---|---|---|---|---|
| H-01 | Opens on coffee | Cappuccino centred, smaller than the plates | Centred (417 of 834 px). 466 px vs 613 px plates | PASS | `*-landing-coffee.png` |
| H-02 | Autoplay | Moves to the next dish and changes the background | Background rgb(255,255,255) → rgb(226,224,220) | PASS | `home-*.json` |
| H-03 | Keyboard | Arrow keys step through all 7 dishes and loop | Visited 0→6 and looped | PASS | `home-*.json` |
| H-04 | 12 rapid ArrowRight presses | Settles on one dish, no broken state | Settled on dish 3 | PASS | `home-*.json` |
| H-05 | Drag or swipe | Turns one dish | 4 → 5 | PASS | `home-*.json` |
| H-06 | Plate sizes while turning | Constant | Constant | PASS | `home-*.json` |
| H-07 | Pause or stop control for the auto-advancing carousel (WCAG 2.2.2) | A visible way to pause the motion | No control. Autoplay stops only off screen, in a hidden tab, while dragging, or with reduced motion | NOT IMPLEMENTED | Issue I-1 |
| H-08 | Resizing and orientation changes | No overflow, images intact, keys still work | 32 sizes, both engines | PASS | `resize-*.json` |

### 2.3 Global navigation, footer and shared components

| ID | Test | Expected | Observed | Result | Evidence |
|---|---|---|---|---|---|
| N-01 | Bar fold and unfold | Folds into the zero scrolling down, opens scrolling up | As expected | PASS | `home-*.json` |
| N-02 | Zero button menu | HOME · MENU · OUR STORY · JOURNAL · VISIT US; no duplicate, no Locations | As expected | PASS | `*-menu-open.png` |
| N-03 | Escape closes the menu panel | Closes | Closes | PASS | `home-*.json` |
| N-04 | Skip link | First Tab shows "Skip to content" | Visible | PASS | `site.json` |
| N-05 | Focus visibility | Visible focus ring | Visible on the first stops | PASS | `site.json` |
| N-06 | Footer | Links to all five pages, phone, email, no PRESS'D | 7 links | PASS | `*-footer.png` |
| N-07 | Internal links | All reach a page | 10 of 10 | PASS | `site.json` |
| N-08 | /locations | Permanent redirect | 308 → /visit-us | PASS | `site.json` |
| N-09 | Unknown URLs | 404 with a way home | /no-such-page, /blog/no-such-article and /menu/x return 404 | PASS | `site.json` |

### 2.4 WE ARE, Mood, Bento and Our Story (including Community Friendly)

| ID | Test | Expected | Observed | Result | Evidence |
|---|---|---|---|---|---|
| W-11 | WE ARE: four values in order, including COMMUNITY FRIENDLY | Work → Pet → Diet → Community on scroll; icon and text aligned; no overflow | 11 viewports (320–1920, iPad, Galaxy) × 2 engines | PASS | `results/sections.log`, `screenshots/sections/*-3-community.png` |
| W-12 | Icon hover (desktop) and tap (touch) | The matching illustration, including community.webp | 1440 hover; 834 and 370 tap | PASS | `screenshots/sections/*-community-hover.png`, `*-community-tap.png` |
| W-13 | Mood | The plate rolls with the scroll and back on reverse | x 10 → 631 → 10 px | PASS | `screenshots/home/*-mood.png` |
| W-14 | Bento video | Muted, inline, looping; pauses off screen, resumes | All profiles (one slow start under heavy load, not reproduced) | PASS | `home-*.json` |
| W-15 | Bento 360 tile | Work → Pet → Diet → Community down, reverse up | 8 viewports × 2 engines | PASS | `screenshots/sections/bento-360-*.png` |
| W-16 | Our Story values | "Four ideas…"; four values; 4 / 2 × 2 / 1 columns; heading fits | 11 viewports × 2 engines | PASS | `screenshots/sections/our-story-*.png` |

### 2.5 Menu catalogue and browsing

| ID | Test | Expected | Observed | Result | Evidence |
|---|---|---|---|---|---|
| M-01 | Product records | 98 records, 97 visible | 98 / 97; `press-d-frappe` is hidden pending a CAFE360 name | PASS | `data-integrity.json` |
| M-02 | Categories and subcategories | 8 and 18, none empty | 8 and 18 | PASS | `data-integrity.json` |
| M-03 | All view | 97 cards, no duplicates, same order as the server | Yes | PASS | `menu-*.json` |
| M-04 | Each category | Exactly the server's list, in order (25, 14, 10, 11, 7, 8, 13, 9) | Yes, all 8 | PASS | `menu-*.json` |
| M-05 | Subcategory tabs | Group placed under the bar and its tab marked | Yes on every profile after F-5 (end-of-page case) | PASS | `menu-*.json` |
| M-06 | Prices | Positive whole AED; Spanish Latte 26; 9 sandwiches at 39 | Yes | PASS | `data-integrity.json` |
| M-07 | Nutrition | Only the 29 verified values shown; no estimates | 29 cards; no V/VG tags | PASS | `menu-*.json`, `data-integrity.json` |
| M-08 | Photos | Every visible product has an existing image that loads | 97 of 97 load, 0 broken | PASS | `menu-*.json` |
| M-09 | Unique product names | No two visible products share a name | "Build Your Own" is both a protein shake (AED 38) and a smoothie (AED 32) | PARTIAL | Issue I-6; message fixed by F-1 |
| M-10 | Server-rendered catalogue | All products in the HTML without JavaScript | 97 of 97 | PASS | `site.json` |
| M-11 | Category landing after a subcategory tap | Heading in view, nothing half-hidden | Heading correct; the "N items" line above the first section sits half under the bar | PARTIAL | Issue I-2 |

### 2.6 Search and filtering

| ID | Test | Expected | Observed | Result | Evidence |
|---|---|---|---|---|---|
| S-01 | Exact, partial, upper case and extra spaces | Page results = server results | "Tuna Melt", "tuna", "TUNA MELT", "  flat   white " all match | PASS | `menu-*.json` |
| S-02 | Common terms | Page = server | latte 6, avocado toast 3, matcha 5, berry 8, build your own 2, espresso 16 | PASS | `menu-*.json` |
| S-03 | No results | Empty state shown | Shown for "zzzzqx" | PASS | `screenshots/menu/*-02-search-empty.png` |
| S-04 | Clear | All 97 return | Yes | PASS | `menu-*.json` |
| S-05 | Search within a category | Page = server | "latte" in Hot Beverages: 3 = 3 | PASS | `menu-*.json` |
| S-06 | Rapid typing and debounce | Instant page results; one server check | 10 keystrokes → 1 request | PASS | `menu-*.json` |
| S-07 | URL state | Query in the address; survives a refresh; deep link works | `/menu?q=avocado&category=fresh-start` → 7 | PASS | `menu-*.json` |
| S-08 | Multilingual search | Page = server in every script | ar 6, ja 11, ru 6, fr 11, hi 22 | PASS | `menu-*.json` |
| S-09 | API validation | Bad input refused, injection harmless | 400 for a query over 100 characters, an unknown category or language, or a duplicate parameter; 200 with harmless results for markup, SQL-like and null-byte queries; POST 405 | PASS | `site.json` |
| S-10 | On-screen keyboard over search | Field stays visible above the keyboard | Cannot be produced in browser emulation | UNVERIFIED | Physical iPad needed |

### 2.7 Sticky menu bar and product details

| ID | Test | Expected | Observed | Result | Evidence |
|---|---|---|---|---|---|
| B-01 | Sticky bar | Search, categories, language and cart visible and uncovered while scrolling | 11 positions, header collapsed, expanded and footer states | PASS | `screenshots/menu/*-03-sticky-scrolled.png` |
| B-02 | Fully visible cards on the iPad | At least one full 3-card row | WebKit 834×1194: 3 columns; 6–9 fully visible (see the responsive report) | PASS | `menu-webkit-ipad-pro-11-portrait.json` |
| D-01 | Details open in place | Card size and scroll unchanged; focus moves inside | Shortest (Brownies, 32 characters) and longest (Berries Pancake, 84 characters) | PASS | `*-04-details-long.png` |
| D-02 | Escape closes details | Closes | Yes | PASS | `menu-*.json` |
| D-03 | Stepper does not open details | No | Correct | PASS | `menu-*.json` |
| D-04 | Photo tap opens details | Opens | Yes | PASS | `menu-*.json` |
| D-05 | Details kept through resizing | Stays open and inside its card | 32 sizes, both engines | PASS | `resize-*.json` |

### 2.8 Cart, steppers, customisation and pricing

| ID | Test | Expected | Observed | Result | Evidence |
|---|---|---|---|---|---|
| C-01 | Add one product from each category | Card shows 1; cart count rises | Counts 1 → 8 | PASS | `menu-*.json` |
| C-02 | Cart total | Sum of source prices | 8 lines, AED 228 = independent sum | PASS | `*-05-cart-8-categories.png` |
| Q-01 | 10 rapid taps on + | Quantity 10 | 10 | PASS | `menu-*.json` |
| Q-02 | Keyboard Enter and Space on − | Works | 8 | PASS | `menu-*.json` |
| Q-03 | Below 1 | Line removed; back to Add; never negative | Yes | PASS | `menu-*.json` |
| Q-04 | Cart and card stay in sync | Both steppers agree | Yes | PASS | `menu-*.json` |
| Q-05 | Absurd stored quantity | Clamped | 1,000,000 → 99 | PASS | `menu-*.json` |
| K-01 | Full customisation (Cappuccino) | 3 groups, standard option preselected, 14 options at source prices | Yes | PASS | `*-06-customise-full.png` |
| K-02 | Dialog price | Base + extras | AED 38 = 24 + 4 + 5 + 5 | PASS | `menu-*.json` |
| K-03 | Special instructions | Up to 500 characters; shown as text, never run as markup | Capped at 500; markup shown literally | PASS | `menu-*.json` |
| K-04 | Milk-only (protein shakes) | One group, 4 milks | Yes | PASS | `menu-*.json` |
| K-05 | Products without options | "Comment" opens a note-only dialog | Carrot and Tuna Melt | PASS | `menu-*.json` |
| K-06 | Edit a line | Choice changed, price recalculated | Milk changed, same price (both +5) | PASS | `menu-*.json` |
| V-01 | Three Cappuccino variants | Three separate lines at AED 24, 29 and 34 | Yes | PASS | `*-07-variants.png` |
| V-02 | +1 on one variant | Only that line changes | Yes | PASS | `menu-*.json` |
| V-03 | Edit one variant (+Honduras) | Only it is repriced | Yes | PASS | `menu-*.json` |
| V-04 | Remove one variant | Others unchanged; total AED 94 | Yes | PASS | `menu-*.json` |
| V-05 | Edit a variant into an existing one | Lines merge (3 × oat) | Yes | PASS | `menu-*.json` |
| C-03 | Long order (16 lines) | Cart fits; total and WhatsApp button in view | Button 52 px, in view | PASS | `*-08-cart-long.png` |
| C-04 | Resizing with the cart or dialog open | Stays open and in place, no overflow | 32 sizes × 2 engines | PASS | `resize-*.json` |

### 2.9 Persistence, shared iPad and WhatsApp

| ID | Test | Expected | Observed | Result | Evidence |
|---|---|---|---|---|---|
| P-01 | Cart kept | Through refresh, category, search, Back/Forward, rotation, language and other pages | 17 items kept everywhere | PASS | `menu-*.json` |
| P-02 | Corrupt storage | Not JSON, wrong shape, null: page works with an empty cart | Yes | PASS | `menu-*.json` |
| P-03 | Stale prices and unknown IDs | Current prices used; unknown lines dropped | 2 items, AED 78 from current prices | PASS | `menu-*.json` |
| P-04 | Storage never holds prices | Only IDs, quantities, options, notes | Yes | PASS | `data-integrity.json` |
| SP-01 | New Order asks first | Confirmation | Yes | PASS | `menu-*.json` |
| SP-02 | Keep my order | Nothing lost | Yes | PASS | `menu-*.json` |
| SP-03 | Clear | Empty cart and empty state | Yes | PASS | `*-10-cart-empty.png` |
| SP-04 | Next customer after a reload | Previous order and note gone | Yes | PASS | `menu-*.json` |
| W-01 | WhatsApp URL | `wa.me` link to the configured CAFE360 number | Yes | PASS | `menu-*.json` |
| W-02 | Message content | Brand, every product, quantities, choices with extras, unit prices, notes, item count, total | 16-line order, AED 494 = independent sum | PASS | `whatsapp-message-*.txt` |
| W-03 | Same-name products in the message | Staff can tell them apart | Before: two lines both read "Build Your Own". After F-1: "Build Your Own (Protein Shakes)" / "(Smoothies)" | PASS (fixed) | `fix-F1-before.txt`, `fix-F1-after.txt` |
| W-04 | No false confirmation | Never claims the order was received | No success message; the cart is kept | PASS | `menu-*.json` |
| W-05 | Fallback | "Show the order" shows the text; Copy confirms | Yes | PASS | `*-09-whatsapp-fallback.png` |
| W-06 | No real message sent | All WhatsApp requests intercepted | 1 request refused per run | PASS | `menu-*.json` |
| W-07 | Real delivery to the CAFE360 WhatsApp account | Staff receive the order | Not tested; no message may be sent | UNVERIFIED | Needs an authorised real-device test |
| W-08 | Visit Us WhatsApp link | The brief mentions WhatsApp contact | The page has call, email, directions and map; no WhatsApp link | NOT IMPLEMENTED | Issue I-11 (content decision) |

### 2.10 Languages and RTL

| ID | Test | Expected | Observed | Result | Evidence |
|---|---|---|---|---|---|
| T-01 | Translation completeness | Every key in all 11 languages | 0 missing, 0 empty, 0 placeholder mismatches, 97 products each | PASS | `locales.json` |
| T-02 | No raw keys or placeholders on screen | None | None in any language on 5 profiles | PASS | `langs-*.json` |
| T-03 | `lang` and `dir` | Correct for each language | Yes; Arabic `rtl` on the menu and cart | PASS | `langs-*.json` |
| T-04 | No overflow or clipped controls | None at 320, 370, 834, 800×1280 and 1280×800 | None, after F-6 | PASS | `langs-*.json`, `fix-F6-*` |
| T-05 | Cart kept across languages | Same lines and total | AED 97 in all 12 | PASS | `screenshots/langs/*-cart.png` |
| T-06 | Arabic RTL | Menu and cart mirrored; wordmark and site bar stay LTR | Yes | PASS | `screenshots/langs/webkit-ipad-pro-11-portrait-ar*.png` |
| T-07 | Arabic through resizing | No overflow; cart stays open | 32 sizes × 2 engines | PASS | `resize-*.json` |
| T-08 | Native-speaker translation quality | Reviewed by native speakers | Not possible here | UNVERIFIED | Client confirmation |
| T-09 | First paint for returning visitors in another language | No English flash | The page renders in English, then switches after hydration (known) | PARTIAL | Issue I-12 |

### 2.11 Internal pages

| ID | Test | Expected | Observed | Result | Evidence |
|---|---|---|---|---|---|
| O-01 | Our Story | Hero, story, four values including Community Friendly | See §2.4 | PASS | `screenshots/sections/our-story-*.png` |
| J-01 | Journal listing (no database locally) | Graceful empty state | "The first stories are on their way", with links to the Menu and Our Story | PASS | `site.json` |
| J-02 | Journal articles, metadata, drafts, scheduling | Published articles render with metadata | No database connection is configured locally | UNVERIFIED | Needs the staging database |
| J-03 | Studio protection | Login required | /studio, /studio/articles/… and preview redirect 307 → /studio/login; login page not indexable | PASS | `site.json` |
| J-04 | Studio editing and SEO Studio fields | Create, edit and preview articles | Needs credentials and a database | UNVERIFIED | — |
| V-11 | Visit Us | Address, hours, tap-to-call, email, directions, map | All present; map titled and lazy-loaded | PASS | `site.json` |
| V-12 | Social links | Instagram | Not shown; the handle is still unconfirmed | NOT IMPLEMENTED | `docs/business-details-to-confirm.md` |

### 2.12 SEO, accessibility and security (functional parts)

| ID | Test | Result | Evidence |
|---|---|---|---|
| E-01 | Title, description, canonical, Open Graph and `lang` on all 5 pages | PASS | `site.json` |
| E-02 | One h1 per page; alt on every image | PASS | `site.json` |
| E-03 | Staging noindex kept (meta and `X-Robots-Tag`); robots.txt disallows all | PASS | `site.json` |
| E-04 | Structured data (CafeOrCoffeeShop, WebSite) | PASS | `site.json` |
| E-05 | Sitemap with 5 URLs | PASS | `site.json` |
| E-06 | No PRESS'D in any title, description or page text | PASS | `site.json` |
| A-01 | axe: 5 pages and 5 menu states (details, customise, cart, language, Arabic) with no violations | PASS (after F-2) | `site.json`, `fixes/fix-F2-axe.txt` |
| A-02 | Dialog focus in and focus return | PASS | `site.json` |
| A-03 | 200% zoom on all pages without sideways scrolling | PASS | `site.json` |
| A-04 | Tap areas of at least 24×24 px at 834 and 370 px | PASS (after F-4) | `site.json`, `fixes/fix-F4-visit-links.json` |
| A-05 | Reduced motion respected | PASS | `*-stress-reduced-motion.png` |
| X-01 | Dependency audit: 0 vulnerabilities | PASS | `quality-gates.log` |
| X-02 | No secrets in the client bundle; `.env*` git-ignored | PASS | Audit report §22 |
| X-03 | Hardening headers (CSP, X-Frame-Options, Referrer-Policy) | NOT IMPLEMENTED | Issue I-3 |
| X-04 | Console and page errors on all tested pages | PASS (one third-party Google Places message; see I-4) | `home-*.json`, `crawl-*.json` |

### 2.13 Physical devices

| ID | Test | Result | Note |
|---|---|---|---|
| PD-01 | iPad Pro 11" (2nd gen), real Safari | UNVERIFIED | No physical device was available. All iPad results are WebKit emulation at 834×1194 / 1194×834, DPR 2, plus a Safari-bars height of 834×1087 |
| PD-02 | Samsung Galaxy Tab S10 FE+ (SM-X620), Chrome or Samsung Internet | UNVERIFIED | No physical device was available. The viewports are the simulated values from the brief, not measured device values |
| PD-03 | iPhone or Android phones | UNVERIFIED | Emulation only |
