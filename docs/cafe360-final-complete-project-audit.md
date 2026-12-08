# CAFE360 — Final Complete Project Audit

**Date:** 8 December 2026
**Scope:** the complete CAFE360 website, tested end to end on the running local production build:
- functional, visual, responsive, performance, accessibility, SEO, security, build and code quality;
- launch readiness.

**Build tested:** `next build` + `next start` (Next.js 16.5, React 19.3), port 3399, final code including the corrections in §25.
**Tools:**
- Playwright 1.65.1, driving WebKit (Safari engine) and Chromium (Chrome and Samsung Internet engine);
- axe-core 4.14.0;
- Lighthouse 12.8.2;
- `tsc`, ESLint, `npm audit`.

**Companion documents:**
- [cafe360-final-functional-test-matrix.md](cafe360-final-functional-test-matrix.md): every test, row by row;
- [cafe360-final-responsive-device-report.md](cafe360-final-responsive-device-report.md): every device profile.

**Evidence:** `docs/audit/final-audit/`, organised as:
- `scripts/`: every test, re-runnable;
- `results/`: machine-readable JSON, logs, before and after evidence in `results/fixes/`;
- `screenshots/`: `pages/`, `home/`, `menu/`, `langs/`, `resize/`, `sections/`.

**Limits of this audit, stated up front:**
- **No physical iPad or Samsung tablet was available.** All device results are browser emulation of the stated CSS viewports.
- **No real WhatsApp message was sent.** Every request to WhatsApp was intercepted and refused by the test harness.
- **The Journal database and Studio credentials were not available locally.** Journal articles and Studio editing are unverified.
- Lighthouse and the throttled measurements are **lab (synthetic) figures**, not field Core Web Vitals.
- Zero automated accessibility findings do not prove full accessibility compliance.

---

## 1. Executive summary

| Measure | Result |
|---|---|
| **Total features identified** | **62** (inventory, §2) |
| **Features tested** | **57**: everything except the 5 UNVERIFIED items. The 4 NOT IMPLEMENTED items were checked and confirmed absent |
| **Features passed** | **49** |
| **Features failed** | **0** |
| **Features partially working** | **4** (duplicate "Build Your Own" name; English flash on first paint for returning visitors; Journal empty state only; loader "region" accessibility finding) |
| **Features unverified** | **5** (real WhatsApp delivery, native translation quality, Journal articles, Studio editing / SEO Studio, on-screen keyboard) |
| **Features not implemented** | **4** (carousel pause control, Visit Us WhatsApp link, social links, security headers) |
| **Responsive viewports tested** | **50** CSS viewports (320 × 568 to 3440 × 1440), each in **2** engines; 500 page loads with 0 issues. The functional suites added 15 menu profiles, 8 homepage profiles, 5 language profiles and 32-step resize sequences |
| **Browser engines tested** | **2**: WebKit (Safari engine) and Chromium (Chrome and Samsung Internet engine) |
| **Automated checks on the final build** | Menu 1526 / 1526 · languages 545 / 545 · site 71 / 71 · resize 26 / 26 · homepage 295 / 296 (one third-party map message) · sections all pass |
| **Critical issues** | **0** |
| **High-priority issues** | **0** |
| **Medium-priority issues** | **4** found; **3 fixed** (F-1, F-2, F-6); **1 open** (I-1 carousel pause control) |
| **Low-priority issues** | **14** found; **2 fixed** (F-4, F-5); **12 open** (of which 5 are client or content decisions, 2 external settings, 1 observation) |

**Customer-facing iPad Pro 11" (2nd gen), portrait 834 × 1194, WebKit:**
- the product grid has **3 columns** (cards 257 × 294 px);
- **8–9 products are fully visible** with the global header collapsed;
- **6 products (two complete rows)** are fully visible with the header expanded;
- **8** are fully visible with the header collapsed at the Safari-bars height of 834 × 1087.

Partly visible cards are not counted.

**Samsung Galaxy Tab S10 FE+ (SM-X620), representative measurements:**

| Simulated viewport | Columns | Fully visible cards on arrival / scrolled |
|---|---|---|
| 800 × 1280 | 3 | 6 / 8 |
| 1000 × 1600 | 4 | 12 / 10 |
| 1280 × 800 | 5 | 0 / 7 |
| 1600 × 1000 | 6 | 6 / 8 |

All 8 simulated sizes pass the menu suite (102 / 102). **The tablet's actual browser viewport was not available.** No physical device was accessible, and these are simulated CSS viewports, not confirmed device measurements.

**Launch status: READY WITH MINOR FIXES** (reasons in §29).

---

## 2. Complete feature inventory

**Result key:**
- **PASS:** fully tested and working.
- **FAIL:** tested and not working.
- **PARTIAL:** works, with limitations.
- **UNVERIFIED:** cannot be tested with the available access.
- **NOT IMPLEMENTED:** referenced or expected, but not present.

**Supported devices:**
- **All** = the 50 crawled viewports (320 px to 3440 px) in both engines;
- **iPad** and **Samsung** = the priority profiles.

| # | Feature | Main source files | Expected behaviour | Tested behaviour | Devices | Result | Limitations |
|---|---|---|---|---|---|---|---|
| 1 | Public pages, routing, 404, redirect | `src/app/(site)/*`, `not-found.tsx`, `next.config.ts` | 5 public pages; unknown URLs 404; /locations → /visit-us | 5 pages 200; three 404 cases; 308 redirect | All | PASS | — |
| 2 | First-visit intro loader | `components/layout/Loader.tsx`, `lib/loader-script.ts` | Black screen, 15°→360° counter, only the coffee at the centre, opens into the landing | Monotonic counter; black confirmed from pixels; lifts in about 3.9–4.9 s | All | PASS | Replays on a homepage refresh, by design |
| 3 | Compact loader on internal pages and refreshes | same | Short loader only; never the intro | Lifts in about 1.9–2.0 s; no intro | All | PASS | — |
| 4 | Loader resilience | same | Never stuck | Slow 3G, missing hero image, late JS, no JS, reduced motion: all lift | All | PASS | — |
| 5 | Landing hero carousel | `components/landing/Hero.tsx`, `FoodCarousel.tsx`, `HeroDock.tsx`, `data/hero-products.ts`, `lib/carousel-config.ts` | Coffee first; autoplay; arrow keys; drag or swipe; loop | All confirmed; stable plate sizes; survives 32 resizes | All | PASS | — |
| 6 | Carousel pause control (WCAG 2.2.2) | `components/landing/FoodCarousel.tsx` | Visible pause for auto-advancing content | No control. Autoplay stops only off screen, in a hidden tab, while dragging, or with reduced motion. The code already has a `setPaused` hook that no control uses | All | NOT IMPLEMENTED | Issue I-1 |
| 7 | Global bar fold and unfold | `components/layout/BrandBar.tsx`, `SiteChrome.tsx`, `site.css` | Folds into the zero going down, opens going up | Confirmed | All | PASS | — |
| 8 | Zero menu panel | `components/layout/Zero.tsx`, `components/landing/Navigation.tsx`, `data/navigation.ts` | Five links; Escape closes | Confirmed | All | PASS | — |
| 9 | Skip link and focus indicators | `app/layout.tsx`, `site.css` | First Tab shows the skip link; visible focus | Confirmed | Desktop, keyboard | PASS | — |
| 10 | Smooth scrolling | `components/layout/SmoothScroll.tsx` | Smooth, no scroll lock | No stuck scroll in 500 crawled loads | All | PASS | — |
| 11 | WE ARE (Work, Pet, Diet, Community Friendly) | `components/home/WeAre.tsx`, `data/content.ts` | Four values in sequence on scroll | See §6 | All | PASS | — |
| 12 | Icon hover and tap | `WeAre.tsx`, `site.css` | Hover on pointer devices, tap on touch | See §6 | All | PASS | — |
| 13 | What's Your Mood | `components/home/Mood.tsx` | Plate rolls with the scroll and reverses | x 10 → 631 → 10 px, both directions | All | PASS | — |
| 14 | Culture Bento grid and video | `components/home/Bento.tsx`, `BentoVideo.tsx`, `BentoMotion.tsx` | Video muted, inline, looping; pauses off screen | Confirmed (see I-5 for one slow start under heavy load) | All | PASS | — |
| 15 | Bento 360 tile (four zero icons) | `Bento.tsx`, `BentoMotion.tsx`, `public/images/360/*` | Cycles Work → Pet → Diet → Community | See §6 | All | PASS | — |
| 16 | Footer | `components/layout/Footer.tsx` | Five pages, phone, email, no PRESS'D | 7 links | All | PASS | Instagram pending (#52) |
| 17 | Our Story (four values) | `app/(site)/about/page.tsx`, `components/story/StoryMotion.tsx`, `data/content.ts` | Hero, story, four values including Community | See §6 | All | PASS | Meta description unchanged (I-13) |
| 18 | Catalogue data | `data/menu.ts`, `data/products.ts` | 97 visible products, 8 categories, 18 subcategories, verified prices | Confirmed from source and page | — | PASS | Press'd Frappe hidden (#61) |
| 19 | Unique visible product names | `data/menu.ts` | Names identify one product | "Build Your Own" is both a shake (AED 38) and a smoothie (AED 32) | All | PARTIAL | I-6; order message fixed (F-1) |
| 20 | Category filtering | `components/menu/MenuBrowser.tsx` | Exactly the category's products, in order | All 8 match the server | All | PASS | — |
| 21 | Subcategory navigation and scroll spy | same | Jumps to the group; marks its tab | All 18; end-of-page marking fixed (F-5) | All | PASS | I-2 (cosmetic) |
| 22 | Search (instant + server check) | `MenuBrowser.tsx`, `lib/menu-search.ts`, `app/api/products/search` | Instant local results; one debounced server check | Page = server for 11 queries; 1 request per burst | All | PASS | — |
| 23 | Multilingual search | same, `lib/i18n/*` | Native-script queries work | ar, ja, ru, fr, hi match the server | All | PASS | — |
| 24 | URL state (category, search, section) | `MenuBrowser.tsx` | Shareable and refresh-safe | Deep links and refreshes keep the state | All | PASS | — |
| 25 | Sticky menu bar | `MenuBrowser.tsx`, `site.css` | Search, categories, language and cart always reachable | 11 positions, 3 header states | All | PASS | — |
| 26 | Product grid and card layout | `components/menu/MenuCard.tsx`, `site.css` | iPad ≥ 3 columns; no overflow | iPad 3 columns; 2–6 columns elsewhere; no overflow after F-6 | All | PASS | — |
| 27 | Product details in place | `MenuCard.tsx` | Opens inside the card; Escape closes; focus inside | Confirmed, shortest and longest text | All | PASS | — |
| 28 | Verified nutrition | `data/nutrition-records.ts` | Only the 29 confirmed values | 29 cards; no estimates | All | PASS | 62 estimates await the client |
| 29 | Add to cart | `components/menu/MenuCard.tsx`, `Stepper.tsx`, `lib/order/cart.ts`, `store.ts` | Counts update on card and bar | One product per category, counts 1→8 | All | PASS | — |
| 30 | Quantity steppers | `components/menu/Stepper.tsx`, `lib/order/cart.ts` | Fast taps, keyboard, never negative, max 99 | 10 rapid taps = 10; Enter and Space; clamped to 99 | All | PASS | — |
| 31 | Customisation: full, milk-only, note-only | `components/menu/ItemDialog.tsx`, `data/ordering.ts` | Groups and prices from the source; notes up to 500 characters, never run as markup | All three kinds confirmed; AED 38 = 24 + 4 + 5 + 5 | All | PASS | Options per product await the client |
| 32 | Variant pricing | `lib/order/cart.ts` | Each variant is its own line and price | 24 / 29 / 34; edit, +1 and remove each affect one line; merge works | All | PASS | — |
| 33 | Cart interface | `components/menu/CartDrawer.tsx` | Lines, choices, notes, total, actions | A 16-line order keeps the total and button in view | All | PASS | — |
| 34 | Cart persistence and validation | `lib/order/store.ts`, `lib/order/cart.ts` | Kept across pages; corrupt data harmless; prices never stored | All cases pass | All | PASS | — |
| 35 | Shared-iPad "New order" | `components/menu/CartDrawer.tsx` | Asks first; clears for the next customer | Confirmed | All | PASS | — |
| 36 | WhatsApp order link and message | `lib/order/message.ts` | `wa.me` link to the CAFE360 number with the full order | Complete; total matches an independent sum; unambiguous names after F-1 | All | PASS | — |
| 37 | WhatsApp fallback (Show / Copy) | `components/menu/CartDrawer.tsx` | Text visible and copyable | Confirmed | All | PASS | — |
| 38 | Real WhatsApp delivery | external | Staff receive the order | Not tested (no message may be sent) | — | UNVERIFIED | Needs an authorised real-device test |
| 39 | Language selection (12 languages) | `lib/i18n/menu-language.ts`, `menu-locales.ts`, `components/menu/LanguageDialog.tsx` | All 12 complete; selection remembered | Confirmed, 5 profiles | All | PASS | — |
| 40 | Arabic RTL | same, `site.css` | Menu and cart RTL; site bar and wordmark LTR | Confirmed | All | PASS | — |
| 41 | Language state consistency | same | Cart, prices and search kept across languages | Total AED 97 in all 12 | All | PASS | — |
| 42 | First paint for returning visitors | same | Chosen language from the first paint | English first, then the saved language | All | PARTIAL | I-12 (known) |
| 43 | Translation quality | `lib/i18n/menu-locales.ts` and the locale data | Reviewed by native speakers | Not possible here | — | UNVERIFIED | Client confirmation |
| 44 | Product search API | `app/api/products/search/route.ts` | Validates input; read-only | 400 for bad input; harmless on injection; POST 405 | — | PASS | — |
| 45 | Journal listing | `app/(site)/blog/*`, `lib/journal/public.ts`, `components/journal/*` | Articles, or a graceful empty state | Graceful empty state (no database locally) | All | PARTIAL | Articles unverified (#46) |
| 46 | Journal articles and metadata | same | Article pages with metadata | Not testable without the database | — | UNVERIFIED | Needs the staging database |
| 47 | Studio protection | `app/studio/*`, `proxy.ts`, `lib/journal/auth.ts` | Login required; not indexable | 307 → /studio/login on 3 routes; login noindex | — | PASS | — |
| 48 | Studio editing and SEO Studio fields | `app/studio/*`, `components/studio/*` | Create, edit, preview | Not testable without credentials and a database | — | UNVERIFIED | — |
| 49 | Visit Us: address, hours, call, email, directions | `app/(site)/visit-us/*`, `data/locations.ts` | Correct and tappable | Present; tap areas 26 px after F-4 | All | PASS | — |
| 50 | Visit Us map | same | Embedded, titled, lazy | Confirmed | All | PASS | Third-party console message (I-4) |
| 51 | Visit Us WhatsApp link | — | Possible contact route | Not present | — | NOT IMPLEMENTED | I-11 (content decision) |
| 52 | Social links (Instagram) | — | Official handle | Not shown; handle unconfirmed | — | NOT IMPLEMENTED | Client confirmation |
| 53 | SEO metadata | `app/**/page.tsx`, `lib/site.ts`, `lib/title.ts` | Title, description, canonical, Open Graph, lang, one h1 | All 5 pages | — | PASS | — |
| 54 | Structured data | `lib/structured-data.ts` | CafeOrCoffeeShop, WebSite | Present on all pages | — | PASS | — |
| 55 | Staging protection, sitemap, robots | `app/robots.ts`, `app/sitemap.ts`, `next.config.ts` | noindex meta and header; robots disallow; sitemap | Confirmed; noindex kept | — | PASS | Switch at launch only with approval |
| 56 | Accessibility | whole site | No axe violations; keyboard; zoom; targets | 0 violations in 10 page and dialog states after F-2; zoom and targets pass. While the loader shows, axe reports "region" (moderate) on `.loader` | All | PARTIAL | I-14; manual screen-reader pass not done |
| 57 | Reduced motion | `site.css`, motion components | Animations reduced | Confirmed | All | PASS | — |
| 58 | Security headers | `next.config.ts` | CSP, X-Frame-Options, Referrer-Policy | Not set; `x-powered-by` exposed | — | NOT IMPLEMENTED | I-3 |
| 59 | Dependency security | `package-lock.json` | No known vulnerabilities | `npm audit`: 0 | — | PASS | — |
| 60 | Secret handling | `.gitignore`, `process.env` use | No secrets in Git or the client bundle | Confirmed | — | PASS | — |
| 61 | Hidden product (Press'd Frappe) | `data/menu.ts` | Hidden until renamed | Hidden in the page, search and API | — | PASS | Needs a CAFE360 name |
| 62 | On-screen keyboard handling | `site.css` (dialogs use `92svh` / `100dvh`) | Fields stay visible with the keyboard open | Not reproducible in emulation | — | UNVERIFIED | Physical devices |

**Totals:**

| PASS | FAIL | PARTIAL | UNVERIFIED | NOT IMPLEMENTED | Total |
|---|---|---|---|---|---|
| 49 | 0 | 4 | 5 | 4 | **62** |

---

## 3. Functional testing results

| Suite | Runs | Checks | Result |
|---|---|---|---|
| Data integrity (source) | 1 | 33 | 32 pass; 1 failure: the duplicate name "Build Your Own" (I-6) |
| Locales (source) | 11 languages | 128 keys + 97 products each | 0 missing, 0 empty, 0 placeholder mismatches |
| Site (SEO, API, studio, links, Visit Us, axe, keyboard, zoom, targets) | 1 | 71 | **71 / 71** |
| Homepage | 8 profiles | 296 | **295 / 296** (third-party map message) |
| Menu and ordering | 15 final-build profiles | 1526 | **1526 / 1526** |
| Languages (browser) | 5 profiles × 12 languages | 545 | **545 / 545** |
| Continuous resize | 2 engines | 26 | **26 / 26** |
| Crawl | 50 viewports × 5 pages × 2 engines | 500 loads | **0 issues** |
| Section regression (WE ARE, hover and tap, Our Story, Bento 360) | 11 / 3 / 11 / 8 viewports × 2 engines | — | **All pass** |
| Tablet performance (4× CPU) | 1 | — | See §19 |
| Lighthouse | 5 pages × 2 presets | — | See §19 |

Console and page errors:
- None from site code on any tested page or engine.
- The only console messages seen were third-party: the Google Places component of the embedded map (I-4).

---

## 4. Homepage animation results

| Item | Result | Evidence |
|---|---|---|
| Intro loader (first visit) | PASS. Black from pixel sampling; the counter climbs 15° → 360° without stepping back (87 values); only the coffee at the centre during the handover; lifts in 3.9–4.9 s | `results/home-*.json`, `screenshots/home/*-loader-progress.png` |
| Refreshes and internal pages | PASS. Compact loader only (about 2.0 s); the homepage refresh replays the intro by design | same |
| Stress cases | PASS. Slow 3G, missing hero image, late JS, no JS and reduced motion never leave a stuck loader | `screenshots/home/*-stress-*.png` |
| Hero carousel | PASS. Coffee first and centred, smaller than the plates; autoplay; keys; drag; loop; 12 rapid key presses settle cleanly | `home-*.json` |
| Mood | PASS. The plate rolls with the scroll and returns on reverse | `*-mood.png` |
| Bento video | PASS. Muted, inline, looping; pauses off screen and resumes | `home-*.json` |
| WE ARE, Our Story values, Bento 360 tile | See §6 | `screenshots/sections/` |

Across 8 homepage profiles, 295 of 296 checks pass:
- **WebKit iPad landscape:** a Google Places console message from the third-party map (I-4).
- **First run at 1920×1080:** under heavy parallel test load, the bento video had not started within 8 s. A re-run on a quiet machine passed 37 / 37. It was not reproduced, and is recorded as observation I-5.

---

## 5. Navigation results

PASS throughout. Details are in matrix §2.3.

- **Bar:** folds and unfolds; never covers the menu bar.
- **Zero menu:** five pages, no duplicates, no Locations; Escape closes it.
- **Links and redirect:** 10 of 10 internal links reach a page; /locations gives a 308.
- **Unknown URLs:** 404 pages with a way home.
- **History:** Back and Forward never leave a stuck loader.

---

## 6. Community Friendly verification

**Result: PASS on every tested viewport in both engines.** The scripts are copies of the earlier Community Friendly audit scripts, re-run on the final build with output to `screenshots/sections/` and `results/sections.log`.

| Section | What was verified | Viewports × engines | Result |
|---|---|---|---|
| **WE ARE** | Four values in order: Work, Pet, Diet, **Community Friendly**. Icon and text aligned (equal tops). Description width within the title. No overflow from 320 px to 1920 px. Scroll distance scaled for four values | 11 (1920, 1440, 1280 × 720, iPad portrait and landscape, Galaxy 820 × 1312 and 1312 × 820, 390, 370, 360, 320) × 2 | PASS |
| **Icon hover and tap** | Hover (pointer) and tap (touch) switch to the matching illustration: work, pet, diet, **community.webp** | Desktop 1440 (hover), iPad 834 (tap), 370 (tap) | PASS |
| **Our Story values** | "Four ideas shape every visit to CAFE360." Four values including Community Friendly. 4 columns at ≥ 1200 px, 2 × 2 at 761–1199 px, 1 column on phones. The heading fits its column (spare space ≥ 1 px). Dividers correct | 11 × 2 | PASS |
| **Bento 360 tile** | The zero icon cycles Work → Pet → Diet → **Community** scrolling down, and back in reverse scrolling up | 8 × 2 | PASS |

Visual check: the COMMUNITY FRIENDLY smile icon and text are consistent with the other three values on the iPad, phones and desktop (`screenshots/sections/ipad-pro-11-portrait-834x1194-3-community.png`, `our-story-*.png`, `bento-360-*-3-community.png`). The Our Story meta description does not yet mention the fourth value (I-13, optional).

---

## 7. Menu catalogue verification

| Check | Result |
|---|---|
| Records / visible | 98 / 97. `press-d-frappe` is hidden pending a CAFE360 name |
| Categories / subcategories | 8 / 18; none empty; every product in a real category |
| Per category (page = server, in order) | Fresh Start 25 · Hot Beverages 14 · Iced Beverages 10 · Protein Shakes/Bars 11 · Smoothies 7 · Fresh Juices 8 · Refreshing Drinks 13 · Sandwiches 9 |
| Prices | All positive whole AED amounts. Spanish Latte 26. All 9 sandwiches 39 |
| Options and prices | Beans: Brazil 0, Honduras 2, El Salvador 3, Hamasho 4, Decaf (Colombia) 4. Milk: Fresh 0, Oat 5, Almond 5, Coconut 5. Syrup: None 0, Caramel, Hazelnut, Vanilla, Pistachio 5 each |
| Customisation types | Full (beans, milk, syrup): hot and cold coffee-type drinks. Milk-only: 7 protein shakes. Note-only "Comment": every other product |
| Nutrition | 29 verified values shown. No estimates published. No V/VG tags |
| Photos | 97 of 97 exist and load. Cafe Latte uses `hot-cappuccino-macchiato.webp`, which the client should confirm (I-7) |
| Text | No PRESS'D in any visible name or description, in any language |
| Duplicate name | "Build Your Own" (shake, AED 38) vs "Build Your Own" (smoothie, AED 32): I-6. Staff now see the subcategory in the order (F-1) |

Source: `results/data-integrity.json`, `results/menu-*.json`.

---

## 8. Search and filtering verification

PASS. Matrix §2.6 has every query.

- **Page vs server:** page results equal the server's for exact, partial, upper-case, extra-space, no-result and in-category queries, and for 5 non-Latin and accented languages.
- **Debounce:** typing 10 characters gives instant results on the page and exactly **one** debounced server request; stale requests are cancelled.
- **Address bar:** the query is kept and survives a refresh; deep links work.
- **API protection:** the API refuses bad input with 400 (query over 100 characters, unknown category or language, duplicate parameter) and POST with 405. Markup, SQL-like and null-byte queries are harmless.

---

## 9. Shopping cart results

PASS.

- One product from each of the 8 categories: 8 lines, total **AED 228**, equal to the independently computed sum.
- A long order (16 lines) keeps the total and the 52 px WhatsApp button in view on every profile.
- The cart survives a refresh, category change, search, Back/Forward, rotation, language switch and other pages.
- **Corrupt storage** (not JSON, wrong shape, null) gives a working page with an empty cart.
- **Stale prices and unknown IDs** in storage are repriced from the current data or dropped.
- **Shared iPad:**
  - "New order" asks first, and "Keep my order" loses nothing;
  - "Clear" empties the cart;
  - after a reload, the previous customer's order and note are gone.

---

## 10. Quantity stepper results

PASS.

- **Rapid taps:** 10 rapid taps give quantity 10.
- **Keyboard:** Enter and Space work on −.
- **Lower limit:** going below 1 removes the line and restores "Add". It never goes negative.
- **Sync:** the card and cart steppers stay in sync.
- **Upper limit:** a stored quantity of 1,000,000 is read back as 99.
- **Details:** the stepper never opens the product details.

---

## 11. Customisation results

PASS.

- **Cappuccino:** 3 groups with the standard choices preselected, and all 14 options at their source prices. The dialog shows AED 38 for 24 + 4 + 5 + 5.
- **Protein shakes:** a single milk group of 4.
- **Products without options** (e.g. Carrot, Tuna Melt): "Comment" opens a note-only dialog.
- **Special instructions:**
  - capped at 500 characters;
  - shown as typed (markup is displayed, never executed);
  - carried into the cart and the WhatsApp message.
- **Editing a line** recalculates its price.

---

## 12. Cart pricing verification (variant regression)

PASS. These are the brief's nine steps.

- Three Cappuccino variants become three separate lines at AED 24, 29 and 34.
- +1 on the oat line changes only that line.
- Editing the almond line (+Honduras) reprices only that line.
- Removing the fresh-milk line leaves the others, with a total of **AED 94**.
- Editing a variant so that it matches an existing one merges the two (3 × oat).

The cart arithmetic is also tested directly against the source in `data-integrity.json`, including rejection of invented options and of options on products that have none.

---

## 13. WhatsApp integration results

| Item | Result |
|---|---|
| URL | `https://wa.me/<CAFE360 number>?text=…`, with the number from configuration (the number confirmed in `docs/business-details-to-confirm.md`) |
| Message | Brand line, then every product with its quantity, choices with extras, unit price and note, then the item count and total. Checked on a 16-line order: AED 494, equal to the independent sum. Example files: `results/whatsapp-message-*.txt` |
| Encoding | The link text is URL-encoded; a note with a line break survives, and decoding the link gives exactly the text shown by "Show the order". Markup typed in a note is shown as text in the page (matrix K-03) |
| Honesty | The site never claims the order was received. After the hand-off the cart stays, and no success message is shown |
| Fallback | "Show the order" shows the full text; "Copy" confirms |
| Same-name products | Fixed (F-1). The two "Build Your Own" items now read "Build Your Own (Protein Shakes)" and "Build Your Own (Smoothies)" in the message |
| Real delivery | **UNVERIFIED.** No message was sent. Each test run made exactly one WhatsApp request, which the harness refused. Delivery to the café's WhatsApp, and how staff read it, needs an authorised test on a real device |

---

## 14. Language and RTL results

PASS on the final build: 5 profiles × 109 checks = **545 / 545**.

- **Translation files:** all 11 have every English key, no empty strings, no placeholder mismatches and no PRESS'D text, and 97 products each with name, description and ingredients. The few strings identical to English are proper nouns or loanwords (e.g. Honduras, Smoothies, kcal).
- **In the browser (12 languages):**
  - no raw keys or placeholders;
  - correct `lang` and `dir`;
  - 97 products;
  - no horizontal overflow, clipped controls or off-screen controls (after F-6);
  - the cart kept at AED 97 in every language.
- **Arabic:**
  - the menu and cart are right-to-left;
  - the site bar and CAFE360 wordmark stay left-to-right;
  - it stays correct through 32 resizes, with the cart open.
- **Known limitation (I-12):** a returning visitor in another language briefly sees English on first paint.
- **Not verified:** a native-speaker review of the 11 translations.

Screenshots: `screenshots/langs/` (every language, menu and cart, on 5 profiles).

---

## 15. Customer-facing iPad results

**Profile:**
- Apple iPad Pro 11" (2nd gen), 834 × 1194 portrait / 1194 × 834 landscape, DPR 2;
- tested in WebKit (Safari engine), with Safari-bar heights of 834 × 1087 and 1194 × 760;
- **emulated; no physical iPad was available.**

| Requirement | Result |
|---|---|
| Columns (portrait) | **3** (cards 257 × 294 px) |
| Fully visible cards, header collapsed | **8–9** (WebKit 834 × 1194); 8 with Safari bars |
| Fully visible cards, header expanded | **6** (two complete 3-card rows) |
| Landscape | 5 columns; at least one full row everywhere; 10 cards on arrival |
| Menu suite | WebKit portrait 101 / 101 · Chromium portrait 102 / 102 · Safari bars 101 / 101 · landscape 101 / 101 |
| Homepage suite | Portrait 37 / 37 · landscape 36 / 37 (third-party map message only) |
| Languages | 109 / 109 |
| Crawl (5 pages, both engines, 4 iPad sizes) | 0 issues |

Four columns at 834 px are **not recommended**: cards would drop to about 190 px wide, at the cost of readability. Details: responsive report §2.

---

## 16. Kitchen-side Samsung tablet results

**Profile:**
- Galaxy Tab S10 FE+ (SM-X620);
- Chromium, at the brief's **simulated** CSS viewports.

**The tablet's actual browser viewport was not available.** No physical device was accessible, so these are not confirmed device measurements.

| Simulated viewport | Columns | Fully visible cards (arrival / scrolled / back up) | Menu suite |
|---|---|---|---|
| 800 × 1280 | 3 | 6 / 8 / 9 | 102 / 102 |
| 900 × 1440 | 4 | 12 / 10 / 14 | 102 / 102 |
| 1000 × 1600 | 4 | 12 / 10 / 14 | 102 / 102 (after F-5) |
| 1125 × 1800 | 5 | 14 / 14 / 14 | 102 / 102 |
| 1280 × 800 | 5 | 0 / 7 / 5 | 102 / 102 |
| 1440 × 900 | 6 | 6 / 8 / 6 | 102 / 102 |
| 1600 × 1000 | 6 | 6 / 8 / 6 | 102 / 102 |
| 1800 × 1125 | 6 | 6 / 8 / 6 | 102 / 102 |

- The crawl is clean at all 8 sizes in both engines.
- The homepage suite passes at 800 × 1280 and 1280 × 800 (37 / 37 each).
- Languages pass at both (109 / 109).
- At 1280 × 800 the first screen of a category has no complete card until the visitor scrolls once (header height; not a defect).
- Samsung Internet's own browser chrome and text-scaling defaults could not be tested.

---

## 17. Other mobile, tablet, laptop and desktop results

**Crawl:**
- 50 profiles × 5 pages × 2 engines = **500 page loads, 0 issues**;
- each page was scrolled top to bottom, checking overflow, off-screen controls, console errors, failed requests and broken images.

**Coverage:**
- **Phones:** 320 × 568 to 480 × 800, including **370 × 640 and 370 × 800**, plus 844 × 390 landscape.
- **Tablets:** 600 × 960 to 1366 × 1024.
- **Laptops and desktops:** 1024 × 768 to 3440 × 1440.

**370 px:**
- menu 102 / 102 (2 columns);
- homepage 37 / 37;
- languages 109 / 109;
- touch targets pass.

**Continuous resizing and orientation:**
- 32 sizes for each of 9 states (carousel, menu, details, dialog, cart, Arabic, Arabic cart, internal pages) in both engines: **26 / 26**.

Full tables: responsive report §5–§6.

---

## 18. Visual design findings

Screenshots inspected, with notes:

- **Landing (iPad, ultrawide 3440, phones):** the wordmark is clean, the coffee is centred and smaller than the plates, and the side plates are cropped symmetrically. Identical with JavaScript disabled.
- **Loader:** black, with a crisp counter and a clean handover to the coffee.
- **WE ARE, Our Story, Bento 360:** see §6.
- **Mood, footer and the giant wordmark:** consistent with the approved design.
- **Menu:** bar, chips, tabs, cards, dialogs and cart consistent across iPad, Samsung, phones and desktop. Arabic is correctly mirrored, with the wordmark kept LTR.
- **Visit Us, Journal empty state:** consistent typography and spacing.

**Findings:**

| ID | Finding | Severity | Status |
|---|---|---|---|
| F-6 | In long-word languages on narrow phones (Malayalam 320–390 px; French, Italian, Spanish, Japanese and Russian at 320 px), the card's second action link ran past the card edge, overflowing the page by up to 39 px | MEDIUM | **Fixed** (§25) |
| I-2 | After tapping the first subcategory tab of a category, the "N items" line sits half under the menu bar's bottom border. Seen on every profile | LOW | Open |
| I-7 | Cafe Latte shows the `hot-cappuccino-macchiato.webp` photo | LOW | Client to confirm |

No inconsistencies were found in brand colours, fonts or logo use. No PRESS'D branding appears anywhere.

---

## 19. Performance measurements

All figures are **lab measurements** on a local machine (Lighthouse simulated throttling, and Chromium CPU slowdown). They are **not field Core Web Vitals**, and **not measurements on a physical iPad or Samsung tablet**.

### 19.1 Lighthouse 12.8.2 (local production build, default simulated throttling)

The mobile preset simulates a mid-range phone on slow 4G with 4× CPU slowdown; desktop is unthrottled.

| Page | Preset | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | Requests | Transfer |
|---|---|---|---|---|---|---|---|---|---|---|---|
| / | mobile | 75 | 100 | 100 | 69 | 2.5 s | 5.7 s | 46 ms | 0 | 60 | 1477 KB (JS 649, img 705) |
| /menu | mobile | 73 | 96 | 100 | 69 | 0.9 s | 5.9 s | 21 ms | 0 | 47 | 1139 KB (JS 233, img 779) |
| /about | mobile | 77 | 96 | 100 | 69 | 0.9 s | 5.4 s | 25 ms | 0 | 38 | 880 KB (JS 212, img 550) |
| /blog | mobile | 83 | 96 | 100 | 69 | 0.9 s | 4.7 s | 21 ms | 0 | 37 | 573 KB (JS 241, img 207) |
| /visit-us | mobile | 73 | 96 | 100 | 69 | 0.9 s | 6.4 s | 24 ms | 0 | 61 | 915 KB (JS 684, img 94) |
| / | desktop | 94 | 100 | 100 | 69 | 0.2 s | 1.0 s | 0 ms | 0 | 51 | 992 KB (JS 241, img 620) |
| /menu | desktop | 95 | 100 | 100 | 69 | 0.2 s | 1.4 s | 0 ms | 0 | 74 | 1681 KB (JS 233, img 1320) |
| /about | desktop | 95 | 100 | 100 | 69 | 0.2 s | 0.9 s | 0 ms | 0 | 40 | 857 KB (JS 212, img 528) |
| /blog | desktop | 97 | 100 | 100 | 69 | 0.2 s | 0.9 s | 0 ms | 0.008 | 39 | 609 KB (JS 241, img 243) |
| /visit-us | desktop | 83 | 100 | 100 | 69 | 0.2 s | 2.4 s | 0 ms | 0 | 102 | 1175 KB (JS 684, img 304) |

**Reading these figures:**
- **SEO 69 on every page** comes from one audit, `is-crawlable`, which fails because the **staging noindex is intentionally on**. It is not a defect and was not changed.
- **Accessibility 96 on mobile** (/menu, /about, /blog, /visit-us) comes from `target-size` on the zero menu button: its box is 20 × 29 px, but an existing `::after` gives it a measured tap area of 44 × 44 px (checked with `elementFromPoint` at 412 × 823). Lighthouse measures the box only, so this is a false positive.
- **Mobile LCP (4.7–6.4 s)** is a simulated slow-4G figure. On every page the loader holds the page until its handover, by design, so LCP includes the loader. Desktop LCP is 0.9–2.4 s. TBT stays at or below 46 ms and CLS at or below 0.008 everywhere.
- **/visit-us** carries the Google Maps embed: about 684 KB of third-party JavaScript and up to 102 requests. It is lazy-loaded, but in view on that page.
- **Font display:** the Adobe Fonts `font-display` flag (I-8) can only be changed in the Adobe project settings (`docs/seo/launch.md`).

### 19.2 Loader and hero timing (Playwright, from `home-*.json`)

| Situation | Loader gone after |
|---|---|
| First visit (intro), iPad WebKit | about 3.9–4.9 s (an animation of fixed length, by design) |
| Internal page, direct open | about 1.9–2.0 s |
| Slow 3G (Chromium) | about 4.9–5.9 s |
| Missing hero image | about 4.5 s |
| JavaScript disabled | 40 ms (server HTML shown) |

The hero (coffee) is visible as soon as the loader lifts.

### 19.3 Tablet interaction timing: Chromium, 834 × 1194, DPR 2, **4× CPU slowdown** (`perf-tablet.json`)

| Interaction | Input → painted |
|---|---|
| Category switch (Smoothies) | 166 ms |
| Back to All (97 cards) | 997 ms |
| Search "latte" (instant results) | 60 ms |
| Clear search | 101 ms |
| Add to cart (first item; the cart badge appears) | 443 ms |
| Stepper + | 80 ms |
| Open details | 98 ms |
| Open cart | 104 ms |

**Scrolling the whole menu** (4× CPU):
- 177 frames; median frame gap 17 ms, 95th percentile 17 ms;
- 0 frames over 50 ms;
- **0 long tasks**.

**Menu page memory:** JS heap 15.2 MB, 3541 DOM nodes.

These are emulation figures, **not measurements on the 2020 iPad Pro**. Re-check smoothness, video playback and memory on the device (§28).

### 19.4 Memory across repeated navigation (I-16, LOW)

Cycling Home → Menu → Our Story → Visit Us → Home adds about **206 event listeners and 816 DOM nodes per cycle**. The count does not level off after 8 cycles, while the JS heap grows only about 0.25 MB per cycle (`perf-navigation-growth.json`).

**Isolated by page:**
- each homepage remount retains about 133 listeners and 469 nodes;
- each Our Story remount retains about 73 and 347;
- Menu, Visit Us and Journal retain nothing;
- two-page round trips retain nothing, because Next keeps up to 3 routes mounted;
- no listener on `window`, `document`, `<html>`, `<body>` or `document.fonts` grows.

So detached DOM from the two GSAP-animated pages stays referenced after unmount. The cause is unidentified, and could be the framework's route cache or an animation library. Practical impact is small: the customer iPad stays on /menu, and a reload clears everything. **Recommendation:** heap-snapshot retainer analysis of a detached homepage node; not changed in this audit.

### 19.5 Bundles, payloads and resource optimisation

| Item | Measurement |
|---|---|
| Built JavaScript (all routes) | 34 chunks, 1,592 KB raw, about 492 KB gzip |
| JavaScript per page (Lighthouse transfer) | 212–241 KB (684 KB on /visit-us with the map) |
| CSS | 62 KB raw / 15.6 KB gzip + 5.9 KB / 1.8 KB |
| Images on the menu | 97 of 97 `loading="lazy"` with `srcset`; Lighthouse transfer 779 KB (mobile) / 1,320 KB (desktop) on first load |
| Video | `culture-cafe.webm` (bento): muted, inline, played only near the viewport, paused off screen. Not loaded by Lighthouse (outside the first screen) |
| Translations | English is bundled; the 11 other languages load on demand (`import()`), one at a time |
| Fonts | Adobe Fonts kit (external); `font-display` per I-8 |
| Scroll handling | Passive listeners; rAF-throttled scroll spy; GSAP ScrollTrigger inside `gsap.matchMedia`, reverted on unmount (see 19.4) |

**Comparison with the previous report** (`docs/audit/menu-cafe360/implementation-perf-a11y.json`, iPad 768 × 1024):
- menu JavaScript was 231 KB, and is 233 KB now;
- CLS was 0.004–0.007 and is now 0;
- that report's LCP (1.6 s unthrottled; 3.4 s slow 4G + 4× CPU) was measured with a different method, and that report itself notes the loader makes LCP vary widely, so it is not directly comparable with Lighthouse's simulated figure.

No measurable regression from the Coffee landing, Community Friendly or menu updates was found.

---

## 20. Accessibility findings

| Area | Result |
|---|---|
| axe-core 4.14.0 | **0 violations** on /, /menu, /about, /blog, /visit-us and the menu's details, customisation dialog, cart, language dialog and Arabic view, after F-2. Before F-2: `label-content-name-mismatch` (serious) on the language and cart buttons |
| Loader (earlier "region" finding) | **Still present (I-14, LOW).** axe run while the loader is on screen reports `region` (moderate) on `.loader`: its content is outside any landmark. It lasts only while the loader shows (about 2–5 s), and the loader has `role="progressbar"` with a label. A fix needs a landmark wrapper plus a matching change to `loader.css` (which hides every `body > :not(.loader)` while loading). It was not changed, to protect the approved loader; recommended as a small follow-up |
| Keyboard | Skip link first; visible focus; Escape closes the menu, details and dialogs; dialogs take focus and return it to their button; steppers work with Enter and Space |
| Zoom | 200% zoom on all 5 pages without sideways scrolling |
| Touch targets | Every visible control has a tap area of at least 24 × 24 px at 834 px and 370 px (WCAG 2.5.8), after F-4 (Visit Us phone and email links: 18 → 26 px) |
| Reduced motion | Respected; the loader still lifts |
| Images | Every image has `alt`; decorative ones are empty |
| Language | `lang` and `dir` correct for all 12 languages |
| Moving content (WCAG 2.2.2) | **I-1 (MEDIUM, open):** the landing carousel auto-advances with no on-screen pause control. Visitors who set reduced motion are not affected, but others cannot stop it. A small pause button would need design approval |

A manual screen-reader pass (VoiceOver on the iPad) was not done. Zero automated findings is not proof of full compliance.

---

## 21. SEO readiness

| Check | Result |
|---|---|
| Titles and descriptions | Unique on all 5 pages, e.g. "CAFE360 \| Cafe in Nad Al Sheba, Dubai", "Menu \| CAFE360" |
| Canonical, Open Graph, `lang` | Present on all pages |
| Headings | Exactly one h1 per page |
| Server-rendered content | Every page has its content in the HTML without JavaScript; the menu has all 97 products |
| Structured data | CafeOrCoffeeShop and WebSite on every page |
| Sitemap | 5 URLs |
| robots.txt | Disallows everything (staging) |
| Staging noindex | Kept: meta `noindex, nofollow` and `X-Robots-Tag: noindex, nofollow`. Not changed |
| 404 | Correct for unknown pages, articles and menu sub-paths |
| PRESS'D metadata | None |
| Journal article metadata | UNVERIFIED (no database locally) |
| Lighthouse SEO | Limited by the intentional staging noindex (`is-crawlable`); see §19 |

At launch (with approval only): set the production indexing switch, and check that robots.txt and the sitemap point at the production domain.

---

## 22. Security findings

| Check | Result |
|---|---|
| `npm audit` | 0 vulnerabilities |
| Secrets | `.env*` is git-ignored; no environment files or credentials are tracked; no server-only variable appears in the client bundle. Only the WhatsApp number and site URL are public, by design. No values are reproduced in this report |
| Search API | Strict validation (length, duplicates, allowed categories and languages); read-only; POST 405; no reflection of input |
| Cart | Prices never stored; stored lines validated against the current data; invented options refused; quantities clamped to 0–99; notes cleaned and capped at 500 |
| Special instructions | Rendered as text, never as markup; URL-encoded in the WhatsApp link |
| Studio | Every studio route redirects to the login page; the login page is not indexable |
| Response headers (I-3, LOW) | No Content-Security-Policy, X-Frame-Options or Referrer-Policy, and `x-powered-by: Next.js` is exposed. HSTS normally comes from the host. Recommend adding these in `next.config.ts` before launch, testing that the map, Adobe Fonts and the video still load. Not changed here: it is a launch configuration decision |

---

## 23. Production build results

| Gate | Result |
|---|---|
| `npx tsc --noEmit` | OK |
| `npx eslint .` | OK, 0 problems (unused-variable warnings in earlier audit scripts were cleaned up) |
| `npx next build` | OK (re-run after every correction) |
| `npm audit` | 0 vulnerabilities |
| Unit and integration tests | **None exist in the project** (no test script in `package.json`). End-to-end coverage comes from this audit's Playwright suites |
| Hydration warnings, console errors, broken assets | None from site code in 500 crawled loads and all suites |

Log: `results/quality-gates.log`.

**Missing documents named in the brief.** These do not exist in the repository, and the audit continued without them:
- `docs/pressd-menu-complete-audit.md`
- `docs/cafe360-menu-final-qa.md`
- `docs/cafe360-complete-responsive-optimization.md`

**Documents that were reviewed:**
- `cafe360-menu-feature-comparison.md`
- `cafe360-menu-product-data-diff.md`
- `cafe360-menu-development-roadmap.md`
- `cafe360-complete-menu-implementation.md`
- `business-details-to-confirm.md`
- `seo/launch.md`

**Recent changes checked for regressions:** Coffee landing, Community Friendly, and the menu migration. None were found.

---

## 24. Bugs identified

| ID | Severity | Summary | Reproduce | Devices | Files | Recommendation | Status |
|---|---|---|---|---|---|---|---|
| F-1 | MEDIUM | The WhatsApp message listed two different products both as "Build Your Own" | Add the protein-shake and the smoothie "Build Your Own" → Show the order | All | `src/lib/order/message.ts` | Add the subcategory when a name is shared | **Fixed** |
| F-2 | MEDIUM | Language and cart buttons: visible text not part of the accessible name (axe serious) | axe on /menu | All | `src/components/menu/MenuBrowser.tsx` | Labels start with the visible text; a space between the cart's word and count | **Fixed** |
| F-4 | LOW | Visit Us phone and email links had an 18 px tall tap area | Measure the links on /visit-us | Touch | `src/styles/site.css` | 4 px block padding (no layout change) | **Fixed** |
| F-5 | LOW | On tall screens, tapping a second-last subcategory marked the next tab | 1000 × 1600: Fresh Start → Pancakes | Tall portrait | `MenuBrowser.tsx` | Keep the tapped tab marked at the page end | **Fixed** |
| F-6 | MEDIUM | Card action links overflowed narrow cards in long-word languages (page overflow up to 39 px) | 370 px, Malayalam, /menu | Phones | `src/styles/site.css` | Let the two links wrap only when they don't fit | **Fixed** |
| I-1 | MEDIUM | Auto-advancing carousel without a pause control (WCAG 2.2.2) | Open /, wait | All | `components/landing/FoodCarousel.tsx` | A small, on-brand pause/play button wired to the existing `setPaused` hook | Open (design approval) |
| I-2 | LOW | The "N items" line half under the bar after a first-subsection jump | /menu → a category → its first tab | All | `MenuBrowser.tsx` (`goSection`) | For the first section, glide to the list start | Open |
| I-3 | LOW | Hardening headers missing; `x-powered-by` exposed | `curl -I /` | — | `next.config.ts` | Add CSP, X-Frame-Options/`frame-ancestors`, Referrer-Policy; `poweredByHeader: false` | Open (launch configuration) |
| I-4 | LOW | Third-party Google Places console error, intermittent | /visit-us in WebKit | WebKit | Map embed | None needed in code; check the map API key's referrer settings at launch | Open (external) |
| I-5 | LOW | Bento video slow to start once under heavy CPU load | Not reproduced | — | `Bento.tsx` | Observe on the real iPad | Observation |
| I-6 | LOW | Two visible products named "Build Your Own" | /menu?q=build your own | All | `data/menu.ts` | Client to choose distinct names | Client decision |
| I-7 | LOW | Cafe Latte uses the macchiato photo | /menu → Cafe Latte | All | `data/menu.ts` | Client to confirm or supply a photo | Client decision |
| I-8 | LOW | Adobe Fonts `font-display` flagged by Lighthouse | Lighthouse | — | Adobe Fonts project | Set Font display → swap in the Adobe project (`docs/seo/launch.md`) | Open (external setting) |
| I-11 | LOW | Visit Us has no WhatsApp link | /visit-us | All | `app/(site)/visit-us/page.tsx` | Add one if the client wants WhatsApp as a contact route | Content decision |
| I-12 | LOW | Returning visitors in another language briefly see English | Choose Arabic, reload | All | `lib/i18n/menu-language.ts` | Known; server-side language would need an architectural change | Known limitation |
| I-13 | LOW | Our Story meta description does not mention the new fourth value | View the source of /about | — | `app/(site)/about/page.tsx` | Optional copy update | Content decision |
| I-14 | LOW | axe "region" (moderate) on the loader while it is on screen (the earlier finding, still present) | axe during the first-visit loader | All | `components/layout/Loader.tsx`, `styles/loader.css` | Landmark wrapper plus a matching `loader.css` selector change | Open |
| I-16 | LOW | Detached DOM and listeners retained after the homepage or Our Story unmounts (about 0.25 MB heap per 4-page cycle) | Cycle Home → Menu → Our Story → Visit Us repeatedly | All | Home and Our Story motion components | Heap-snapshot retainer analysis | Open |

**Totals:**
- **Critical 0 · High 0 · Medium 4 (3 fixed, 1 open) · Low 14 (2 fixed, 12 open).**
- The open items are **1 medium and 12 low**. Of the 10 low:
  - 1 is an observation (I-5);
  - 5 are client or content decisions (I-6, I-7, I-11, I-12, I-13);
  - 2 depend on external settings (I-4, I-8).

---

## 25. Minor bugs corrected

All corrections are small and preserve the approved design and behaviour.

**Re-verified after every correction:**
- `tsc`, ESLint and the production build;
- the affected suites, re-run on the rebuilt server.

| ID | Change | Before → after evidence |
|---|---|---|
| F-1 | `src/lib/order/message.ts`: a staff-facing name adds the subcategory when two products share a name | `results/fix-F1-before.txt` → `results/fix-F1-after.txt` |
| F-2 | `MenuBrowser.tsx`: the language button label starts with its visible code; the cart label starts with "Cart <n>"; one space between the cart's word and count spans | `results/fixes/fix-F2-axe.txt` (axe 2 serious → 0). The cart button is pixel-identical at 1440 / 834 / 370 (0 differing bytes; `cart-btn-before-*` vs `cart-btn-after-*`) |
| F-4 | `site.css`: `.visit dd a { padding-block: 4px }` | `results/fixes/fix-F4-visit-links.json`: links 18 → 26 px tall; page height and positions unchanged |
| F-5 | `MenuBrowser.tsx`: the tapped subcategory stays marked at the very end of the page while its group is on screen; released once the visitor scrolls away (after the glide) | Before: 1000 × 1600 menu suite 100 / 102 (Pancakes → Cakes & Pastries marked; Protein Shakes → Protein Bars). After: 102 / 102 |
| F-6 | `site.css`: `.card-links { flex-wrap: wrap }` | `results/fixes/fix-F6-card-links.txt`: 52 of 60 language-and-width layouts identical; the 8 that changed are exactly the overflowing ones (overflow 39 / 14 / 12 / 4 px → 0). Screenshots `fix-F6-after-*.png`. Languages 545 / 545 |

**Reverted:**
- F-3, an extra tap area on the zero button. It was unnecessary, because an existing `::after` already provides the area.

**Backups:**
- The original versions of the changed source files are kept outside the repository, in the session scratchpad.
- Nothing was committed, pushed or deployed.

---

## 26. Remaining critical or high-priority issues

**None.** No CRITICAL or HIGH issue remains:
- no broken ordering;
- no pricing error;
- no security issue;
- no major client-device responsive issue.

---

## 27. Client confirmation requirements

| # | Item | Needed |
|---|---|---|
| 1 | Nutrition | 62 estimate sets, Brownies' macros, 5 blanks, Watermelon (180 vs 30 kcal), Ruby Antioxidant Blend. **Only the 29 verified values are shown** |
| 2 | Macchiato (AED 24) shown instead of Matcha (AED 26) | Confirm |
| 3 | Spanish Latte 26 and sandwiches 39 (the workbook says 38) | Confirm |
| 4 | Press'd Frappe | Choose a CAFE360 name, or keep it hidden |
| 5 | "Build Your Own" shake vs smoothie | Distinct names (I-6) |
| 6 | Photos | Cafe Latte (macchiato photo, I-7); Cortado and Flat White share a photo; Spanish Latte and Walnana file names |
| 7 | Options per product | The PRESS'D rule gives teas, frappes, V60 and Cold Drip beans, milk and syrup. Confirm product by product |
| 8 | WhatsApp | Confirm that the configured number takes orders, and that English-only order messages suit the staff. Then run one authorised real order test |
| 9 | Translations | Native review of the 11 languages, Arabic first |
| 10 | Instagram handle | Confirm, then add social links |
| 11 | Visit Us WhatsApp contact | Wanted or not (I-11) |
| 12 | Carousel pause control | Approve a small pause button (I-1) |
| 13 | PRESS'D production data | Production overrides were not read, as instructed. If production renamed, repriced or hid anything, export it read-only and re-run the migration script |
| 14 | Launch settings | Indexing switch, production domain, security headers (I-3), Adobe font-display (I-8): **with approval only** |

---

## 28. Untested features and unavailable external services

| Item | Why | How to close |
|---|---|---|
| Physical iPad Pro 11" (2nd gen) in Safari | Not available | Capture the viewport values (responsive report §7), re-run the menu suite at the measured size, and check the keyboard, scrolling and video |
| Physical Galaxy Tab S10 FE+ (SM-X620) in Chrome and Samsung Internet | Not available | Same |
| Real WhatsApp delivery | Sending is forbidden in this audit | One authorised test order to the café number |
| Journal articles, drafts and metadata; Studio editing; SEO Studio | No database or credentials locally | Test on staging with the Journal database |
| On-screen keyboard behaviour | Cannot be emulated | Physical devices |
| Native translation quality | Needs native speakers | Client review |
| Field Core Web Vitals | Needs real traffic | Vercel Speed Insights or CrUX after launch |
| Screen-reader pass (VoiceOver, TalkBack) | Manual testing on devices | During the device test session |
| PRESS'D production database | Out of scope (read-only, not accessed) | See §27 #13 |

---

## 29. Final launch-readiness recommendation

**Testing confirms the following:**
- **Ordering:** every customer-facing function works on the running production build. That covers browsing, search, the sticky bar, details, cart, steppers, customisation, variant pricing, the WhatsApp hand-off and all 12 languages, including Arabic.
- **Responsiveness:** the site is responsive across the 50 viewports in both engines, including the customer iPad profile (3 columns, 6–9 fully visible cards) and the explicitly required 370 px phone.
- **Issues and gates:** no CRITICAL or HIGH issue remains, and all quality gates pass.
- **Fixes:** five minor defects found during the audit were fixed and re-verified, with before and after evidence.

**Before final client sign-off:**
1. **Physical-device testing** on the iPad Pro 11" and the Galaxy Tab S10 FE+. All device results so far are emulated.
2. **One authorised real WhatsApp order**, to confirm delivery and that staff can read the message.
3. **Business data confirmations** (§27): nutrition, names, photos, options, the WhatsApp number, translations.
4. **One open MEDIUM accessibility item** (I-1, carousel pause control), plus the low-priority items, especially the security headers (I-3) at launch.
5. **Journal and Studio** verification on staging with the database.

A successful build is not the reason for this status. The status rests on the functional, responsive and accessibility evidence above, with the remaining items clearly identified.

## Final launch status: **READY WITH MINOR FIXES.**

**Why not READY FOR CLIENT APPROVAL:**
- one medium accessibility item (I-1) and the launch-time hardening (I-3) are open;
- physical-device testing, real WhatsApp delivery, Journal/Studio verification and the business data confirmations are still outstanding.

**Why not NOT READY:**
- no critical or high issue remains;
- every core ordering and browsing function passes on both engines and on every priority profile.

Nothing has been committed, pushed or deployed. The staging noindex is unchanged.
