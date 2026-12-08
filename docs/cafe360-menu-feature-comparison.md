# CAFE360 Menu: PRESS'D vs CAFE360 Feature Comparison and Tablet-First Design Plan

| | |
|---|---|
| Date | 2026-12-08 |
| Phase | 2: comparison, design planning and technical architecture. **No production code, data, robots or noindex settings were changed. Nothing was committed, pushed or deployed. No orders or messages were sent.** |
| CAFE360 audited | `~/Documents/CAFE360`, commit `cc4c48e`, clean tree. A local production build (`next build` + `next start -p 3399`), stopped after testing |
| PRESS'D reference | `~/Documents/pressd-nextjs/docs/pressd-menu-complete-audit.md` (commit `c1218c3`) and its evidence in `docs/audit/menu/`. **Read-only**: nothing in that project was changed |
| Browsers | Playwright 1.64.1: Chromium headless shell and WebKit 27.2 (the Safari engine, the same version as the PRESS'D audit). Headless, on macOS. **Emulation, not real devices** |
| New evidence | `docs/audit/menu-cafe360/`: `viewport-results.json` (40 runs), `layout-study-results.json` (42 runs), `perf-a11y-results.json`, `product-diff.json`, 95 screenshots of the current page, 63 study screenshots, and the scripts that produced them |
| Companion documents | `docs/cafe360-menu-product-data-diff.md` (product-by-product data), `docs/cafe360-menu-development-roadmap.md` (phases 3A–3F) |

**Evidence labels:**
- **Verified**: read in the code or observed in the running site.
- **Measured**: a number from the scripts in `docs/audit/menu-cafe360/scripts/`.
- **Study**: measured on a **non-production prototype** injected into the test browser only.
- **Inferred**: reasoning that was not directly confirmed.
- **Recommendation**: a proposal awaiting approval.
- **Unverified**: could not be checked (section 15).

---

## 1. Executive summary

**CAFE360 already solves the problem the client raised, but loses navigation while doing so.**
- On a 768×1024 iPad in portrait, the current CAFE360 menu shows **9 complete products** while browsing, against PRESS'D's **2** (Measured, Chromium and WebKit agree).
- It achieves this with a 3-column grid (237×272 px cards) and no menu bars at all.
- The cost: the search box and category filters scroll away with the page.
  - Once a customer is in the products, no category control is on screen.
  - Changing category means scrolling back to the top: up to 10 screen-heights on an iPad with all 96 products shown.
- No CAFE360 product card has an order action. There is no cart, customisation, WhatsApp hand-off, subcategory navigation, dietary display or translation.

**What PRESS'D has that CAFE360 lacks:** ordering, data, subcategory wayfinding and administration.
- **Ordering:**
  - customisation with priced add-ons;
  - special instructions;
  - a persistent cart;
  - an itemised WhatsApp message.
- **Data:** a newer client-driven catalogue (Macchiato, Tuna Melt, AED 26 / 39 prices, workbook nutrition).
- **Wayfinding:** two-level navigation with scroll-spy.
- **Languages:** 12 languages, lazy-loaded.
- **Admin:** a draft, preview and publish menu manager.

**What PRESS'D has that CAFE360 should not copy:** its layout system and its interaction details.
- An 18,798-line stylesheet with 2,947 `!important` rules.
- Bars that hide on scroll and after a navigation tap.
- Nested interactive cards.
- A hand-built fly-to-cart animation.
- An "In Cart ✓" button that silently adds another unit.

**Recommended direction (detailed in sections 7 and 8):**
- **Keep** CAFE360's filter model (category = a real filter with a shareable URL), its search, colour-fill chips, in-place details panel, SSR list and responsive images.
- **Add one compact sticky menu bar of about 108 px:**
  - row 1: search plus category chips;
  - row 2: the selected category's subcategories, with scroll-spy;
  - it never hides while the customer browses.
- **Use a clean 1/2/3/4-column grid** from one rule, with a compact card: photo, name, price, verified dietary tag, one **Add → quantity stepper** control.
- **Layout study (prototype, Chromium and WebKit agree):** with the menu bar always on screen, a 768×1024 iPad shows:
  - **9 complete products** while the brand bar is folded, and **6** when it is open;
  - **6 on the first screen** (today: 3; PRESS'D: 0).
- **On a 960×600 Android landscape** the study shows **8** complete products with the brand bar folded and **4** with it open (PRESS'D: **0**).
- **The minimum of 3 is met at every tested tablet size**, including estimated in-browser heights.
- **Ordering:** migrate PRESS'D's business rules and prices, but rebuild cart identity so that two differently customised drinks are two lines. PRESS'D merges them and overwrites the earlier customisation (Verified in `CartContext.tsx`).
- **Before ordering goes live:**
  - confirm the WhatsApp number and workflow for the **shared** iPad (section 9.5);
  - confirm the catalogue (data document, decisions D1–D12).

**Order of work.** Phases 3A–3F, with one change: 3A (data) and 3B (layout) can run in parallel, and 3C (ordering) must wait for both. See the roadmap.

---

## 2. Method

**What was done:**
1. **Read the full PRESS'D audit** (776 lines) and its raw JSON, plus these PRESS'D source files: `data/menu.ts`, `lib/customization.ts`, `lib/cart.ts`, `components/cart/CartContext.tsx`, `components/menu/menuHelpers.ts`, `lib/i18n/*`, `lib/content/menu.ts`, `locales/*/menu.json`, and both client workbooks.
2. **Read the current CAFE360 code:**
   - the menu itself: route, `MenuBrowser`, `MenuCard`, `Cutout`;
   - data: `data/*`, `lib/catalogue.ts`, `lib/menu-search.ts`, the search API;
   - shared code: `BrandBar`, `lib/nav.ts`, `site.css`.
   Older reports were not relied on.
3. **Measured CAFE360** at the **same 20 viewports** as the PRESS'D audit, in Chromium and WebKit, with the same definitions:
   - **full card:** entirely between the bottom of the fixed or stuck top elements and the bottom of the viewport, and not overlapped by any fixed control;
   - **partial:** any other card on screen.
   The target is Hot Beverages, the audit's target section. The states measured are landing, browsing down (brand bar folded) and after a small scroll up (brand bar open).
4. **Ran axe-core 4.13.0** on the menu and on an open details panel, counted the keyboard tab stops, and measured loading (unthrottled, and slow 4G with 4× CPU).
5. **Ran a layout study.** The proposed menu bar, grid and card were injected as CSS and DOM **into the test browser only**, at 21 viewports in both engines. Six of these viewports are *estimated* in-browser heights for real tablets.
6. **Diffed both catalogues** product by product against the client workbooks (data document).
7. **Checked `npm audit`** and the advisory named in the earlier PRESS'D project audit against CAFE360's installed dependencies.

---

## 3. Current CAFE360 menu (Verified)

| Area | Current implementation | Evidence |
|---|---|---|
| Route | `/menu`, `src/app/(site)/menu/page.tsx`: `h1` "EXPLORE OUR MENU.", lead "Find your next favourite.", then `MenuBrowser`. Static (`○`) in the build | Build output |
| Components | `MenuBrowser.tsx` (233 lines): search, chips, count, grid, Show more, no-match state. `MenuCard.tsx` (142): card and in-place details. `Cutout.tsx` (16): image | Code |
| Catalogue | `src/data/products.ts`: 97 products; `src/data/menu.ts` hides `press-d-frappe`, so **96 shown**. Static TypeScript, edited by deployment only | Code |
| Categories | `src/data/categories.ts`: the same 8 categories and 18 subcategory names as PRESS'D. Products link to subcategories by **name string** | Code |
| Category filtering | A real filter. "All" + 8 chips (`role="group"`, `aria-pressed`), each filling with its palette colour (`--fill`, a 0.34 s scaleX wipe; instant under reduced motion). Changing category resets paging and closes details that are no longer listed | Code; screenshots |
| Subcategories | **No navigation.** Subcategory is shown only inside the details panel ("Hot Beverages / Coffee") | Code |
| Search (front end) | Instant local filtering on every keystroke (`lib/menu-search.ts`). Matching ignores accents and case; every word must match, in any order, and part of a word counts. It searches name, category, subcategory, description and ingredients, and keeps menu order. 100-character limit | Code |
| Search (back end) | 300 ms after the last keystroke, `GET /api/products/search?q=&category=` runs the **same rules** on the server. Its answer replaces the list only if it still matches the box and differs; each keystroke aborts the last request; if it fails, the instant results stay. `Cache-Control: public, max-age=60`. Returns 400 for a parameter given twice, too long, or an unknown category | Code; `curl` |
| URL state | `?category=` and `?q=` are read after hydration (the loader waits) and written with `history.replaceState` (the query after 300 ms). Shared links and refreshes keep them. An unknown category falls back to All | Code |
| Paging | 24 products, then "Show more" (+24). **All 96 cards are in the server HTML**; the rest are `hidden`, so their photos aren't fetched | `curl`: 96 cards, 72 hidden |
| Product card | A colour tile with the photo (4:3 at ≥761 px, 1:1 below), then a row with name and price, then a row with the category name and "View Details". The tile colour cycles by position | Code; screenshots |
| Details | **In place:** a category-coloured layer rises over the photo (GSAP `clip-path`, 0.55 s), showing category / subcategory, name, price and size, description, ingredients, nutrition and options (as text). Inner scroll with a fade hint. Close: × button, Escape, or opening another card. Focus moves into the panel and back to the toggle. Reduced motion: a 0.18 s fade | Code |
| Grid | `repeat(3, 1fr)`, gap `clamp(22px,2vw,36px)` (rows) by `clamp(10px,1vw,20px)` (columns). **2 columns at ≤760 px.** 3 columns at every width above that, up to 1920 (595 px cards). A container query stacks name and price below 250 px card width | `site.css:179–192` |
| Header | Global `BrandBar` (fixed, `--bar` = 45–120 px). Scrolling down **folds it into the last zero of the wordmark** (the menu button). Scrolling up opens it. `data-nav` = `expanded` / `collapsed` / `footer` / `menu-open` (`lib/nav.ts`). The site menu panel makes the page `inert` | Code; measured |
| Images | Pre-sized WebP cut-outs with `srcset` (440 px and full) and `sizes`. 97 of 99 images lazy; `decoding="async"` | Measured |
| SSR | The list is rendered on the server and hydrated in place (`MenuFromUrl` keeps the URL reader out of the list's Suspense boundary, so the 96 cards aren't rebuilt) | Code comment; `curl` |
| Accessibility | axe: **0 violations** on the menu and with details open. Focus ring 3 px. Labelled search with a clear button (44×44). Chips 44 px tall. `role="status"` count. "View Details" has `aria-expanded` and `aria-controls`; the panel is a labelled `region`. Photo tap is `aria-hidden` (a duplicate of the button) | Measured |
| Performance | JS 221 KB and CSS 14 KB transferred on `/menu`; DOM 1,136 nodes; CLS 0; images 2.7 MB at first load (iPad, 2× DPR) and 4.9 MB after showing and scrolling all 96 | Measured (section 14) |

---

## 4. Feature matrix: the 27 verified PRESS'D features

**Columns:**
- **Class:** KEEP / MIGRATE / IMPROVE / ADD / AVOID / DEFER.
- **Cx:** complexity, S / M / L.
- **Perf:** expected performance impact.
- **Pri:** P0 (needed for the tablet target), P1 (ordering), P2, P3.
- **Req:** a client requirement from the PRESS'D audit, section 8:
  - **C** = confirmed;
  - **E** = evidenced by commits only.

| # | Feature | PRESS'D behaviour | CAFE360 now | Limitation | Req | Class | Recommended action | Cx | Depends on | Perf | Pri |
|---|---|---|---|---|---|---|---|---|---|---|---|
| F1 | Menu intro | "EAT · DRINK · REPEAT / THE MENU" + blurb; first card at y=647 on iPad | `h1` (57–168 px) + lead + search + chips; first card at y=495 (iPad); 3 full on landing | Large head on tablets pushes products down | E ("THE MENU" title visible on mobile) | IMPROVE | Smaller `h1` on menu tablets; search and chips move into the sticky bar. Study: 6 full on landing at 768×1024 | S | F8 | None | P0 |
| F2 | Category strip | "All" + 8 jump buttons, scrolls sideways with arrows; `tablist` without tabs (axe critical) | "All" + 8 **filter** chips with colour fill; wrap to 2 rows on tablets (224 px tools block), scroll sideways ≤760 px | Not sticky; 2 rows waste height | — | IMPROVE | One scrolling row inside the sticky bar; keep the colour fill and `aria-pressed`; edge fade instead of arrow buttons; active chip kept in view | M | F8, F5 | None | P0 |
| F3 | Category jump | Tap → smooth-scroll to that category's section of the 98-card page | Tap → filter + URL; the list changes in place | After choosing, the customer may be far down the page | — | KEEP filter / AVOID jump-only | Keep filtering. After a change, scroll the product area's top to just under the sticky bar (instant under reduced motion) and announce the count | S | F8 | None | P0 |
| F4 | Category scroll-spy | IntersectionObserver marks the category in view | Not needed (only one category is listed) | — | — | AVOID (category level) | Only relevant in an "All, grouped" view; not proposed for the first release | — | — | — | — |
| F5 | Active chip auto-centring | Keeps the active category and subcategory buttons centred; RTL-safe | Not needed today (chips wrap) | Needed once chips scroll | — | MIGRATE | Port the logic of `revealInStrip` (`scrollBy` on the strip only, never the page; instant under reduced motion) | S | F2 | None | P1 |
| F6 | Subcategory bar | Numbered chips (01 Coffee…) for 6 of 8 categories; 40 px tall (< 44) | **Missing** | Big categories (Fresh Start 25) have no inner wayfinding | — | MIGRATE | Row 2 of the sticky bar, only for a category with >1 subcategory; 44 px targets; numbered labels optional | M | 3A subcategory IDs, F8 | Small | P0 |
| F7 | Subcategory jump + scroll-spy | Smooth-scroll; the observer updates the active one; the bar **hides** after the jump | Missing | — | — | MIGRATE + IMPROVE | Products grouped under compact subheadings; links jump with `scroll-margin-top` = bar height; spy sets `aria-current`; the bar never hides after a jump | M | F6 | IntersectionObserver only | P0 |
| F8 | Sticky bars | Navbar fixed + 2 sticky bars = **214 px** on iPad (21%) | Only the brand bar (82 px on iPad); nothing menu-specific sticks | No menu controls while browsing | C (≥3 products) | MIGRATE + IMPROVE | **One sticky menu bar of ~108 px** (two 44 px rows + padding). It sits under the brand bar when the bar is open and at the top when it folds, leaving room for the zero button (section 8) | M | BrandBar `data-nav` | One sticky element; no scroll handler beyond the existing nav | P0 |
| F9 | Hide-on-scroll-down bars | Bars slide away on every scroll down; return on scroll up | The brand bar folds into its zero (approved) | PRESS'D's hiding caused the "tap twice" problem on phones | — | AVOID for the menu bar; KEEP the brand bar's fold | The menu bar never hides while the product list is on screen | — | — | — | P0 |
| F10 | "Checkpoint" pulse | Bars show for 1.4 s when a new category is reached | — | Only needed because the bars hide | — | AVOID | — | — | — | — | — |
| F11 | Product card | 4:3 image; name and price chip; raw ingredient preview; Details / Customise or Comment / Add (each ~80 px); 434 px tall on iPad | Image; name and price; category; View Details; 272 px tall on iPad | No order action; the category line is redundant when filtered | — | IMPROVE | Compact card: photo, name (2-line clamp), price, verified dietary tag, **one** Add control that becomes a stepper. No description or ingredients on the card | M | 3C for Add; 3A for tags | Slightly smaller DOM | P0 |
| F12 | Whole-card tap → details | Card is `role="button"` containing 3 more buttons (axe "nested-interactive", 98 nodes) | Photo tap opens details (`aria-hidden` duplicate); "View Details" is the real button | "View Details" text costs a row | — | KEEP (no nesting) + IMPROVE | Make the **product name a `<button>`** (the accessible details trigger, full-width 44 px target); keep the photo tap as a pointer shortcut; Add is a sibling, never inside | S | F11 | None | P0 |
| F13 | Details | Native `<dialog>`: image, name, price, description, "What's inside", nutrition tiles, Customise/Comment, Add to Order. Gold-on-cream contrast 4.44:1 | **In-place animated panel** over the photo (approved) with the same facts as text; no actions | No Add or customise inside; long details scroll in a small tile on narrow cards | — | KEEP + IMPROVE | Keep the in-place panel. Add "Add" and "Customise" at its foot for orderable items; on cards narrower than ~260 px, customisation opens a **bottom sheet** (section 9.2). Show fat and fibre only when verified | M | 3C, 3A nutrition | Panel content is already in the DOM on demand | P1 |
| F14 | Drink customisation | Modal: Beans 5, Milk 4, Syrup 5 radio cards with AED add-ons, comment, running "+ AED x"; Hot + Iced (25) full, Protein Shakes (7) milk only | Options listed as text in details only | Category rule gives teas and frappes coffee beans (data document §6) | E | MIGRATE | Same options and prices; a customisation sheet with native radio groups (`fieldset`/`legend`), defaults pre-selected, running total; per-product mode from 3A data | M | 3A (customisation per product), approval of ordering | Loaded on demand (dynamic import) | P1 |
| F15 | Special instructions | "Comment" modal, 500 chars, saved per **product** even before adding | Missing | Per-product note leaks into every later unit and every later customer | — | MIGRATE + IMPROVE | Note belongs to a **cart line**; ~200 chars (to approve); plain text, trimmed, control characters removed; shown in the cart and the message | S | F16, F20 | None | P1 |
| F16 | Add to cart | "Add +" → yellow "In Cart ✓"; tapping again **adds another unit** | Missing | Accidental duplicates (audit J6) | E (persistent "In Cart" state) | MIGRATE + IMPROVE | **Add** → becomes **[− qty +]** in place for the plain item (section 9.3) | M | 3C cart store | Small client state | P1 |
| F17 | Fly-to-cart | Image clone flies to the cart; ignores reduced motion | — | Fragile, hand-built inline styles | E | AVOID | Replace with: Add turns into a stepper, the cart button's count bumps once (CSS transform, none under reduced motion), and a polite live region says "Cappuccino added. 2 in order." | S | F16 | None | P1 |
| F18 | Cart drawer | Slide-in drawer: items, customisation lines, instructions, ± qty, total | Missing | — | — | MIGRATE (rebuild) | A cart **dialog/sheet** in CAFE360 style: lines with options, add-ons, note, unit and line price, ± stepper, remove, total, "New order", "Send order" | M | F16, F20 | Lazy-loaded | P1 |
| F19 | WhatsApp order | `wa.me/971556838426?text=…`: "Hello PRESS'D!", items, details, customisation, instructions, **image URLs**, total; always English | Missing (the number is listed as the CAFE360 phone, not as an ordering channel) | Brand name; image URLs; impractical on a shared iPad | C (PRESS'D number) | DEFER (until the number and the shared-device flow are approved); MIGRATE the message builder | CAFE360 wording, no image URLs, an order reference, a clear "not confirmed until staff reply" note (section 9.5) | S | Approvals A4–A6 | None | P1 |
| F20 | Cart persistence | `localStorage` `pressd-cart`, `-customizations`, `-instructions`; re-priced from the live menu on load | Missing | Lines keyed by product ID only; no expiry; shared-device privacy | — | MIGRATE + IMPROVE | One versioned key (`cafe360.order.v1`) holding lines with a line key, `updatedAt` and an approved expiry; re-priced and pruned (hidden or removed products) on load; hydrated after paint | M | 3A IDs | ~1 KB | P1 |
| F21 | Language selector | 12 locales; per-locale JSON lazy-loaded; RTL for Arabic; persisted | Missing (English only) | Translations keyed to PRESS'D's text; brand string inside | E | DEFER (separate approval) | Section 10: start with English + Arabic, product text only after the catalogue is final | L | 3A final data | +1 JSON per chosen language, on demand | P2 |
| F22 | Card reveal animation | Fade and rise on first view; off under reduced motion | GSAP rise for cards that join the list (≤12, staggered); off under reduced motion | — | — | KEEP (CAFE360's) | Unchanged | — | — | — | — |
| F23 | Back-to-top | Appears after 300 px | None | — | E | AVOID | The sticky bar keeps navigation in reach; the brand bar's logo already leads home | — | — | — | — |
| F24 | Section home button | Returns to Home | Not needed (real routes; logo link) | — | — | AVOID | — | — | — | — | — |
| F25 | Mobile dock | Bottom bar on phones (Home, Menu, Cart, WhatsApp), covers 73 px | None | Costs height | — | AVOID the dock / ADD a cart button | When ordering is on: a **cart button inside the sticky bar** (tablets) and a small floating one, bottom-right, safe-area aware (phones), only when the order has items | S | 3C | None | P1 |
| F26 | Admin Menu manager | SEO Studio: edit every product field, hide/show, add, reorder, draft → preview → publish, roles | None. CAFE360 Studio manages Journal articles only | Menu changes need a deployment | — | DEFER (Phase 3E) | Section 12: reuse CAFE360 Studio's auth, roles, MongoDB and draft/publish pattern | L | 3A schema; storage approval | Server-only | P2 |
| F27 | Admin translations | Per-locale overrides of product text | None | — | — | DEFER (with 3D/3E) | Only if languages are approved | M | F21, F26 | Server-only | P3 |

**Expected features that neither project has:**

| # | Feature | PRESS'D | CAFE360 | Class | Action | Pri |
|---|---|---|---|---|---|---|
| F28 | Search | None | **Instant + server search** | KEEP | Unchanged rules. In the compact bar, the field shrinks to an icon-led input. Add `searchAliases` (e.g. "expresso", "matcha") once spellings change. Optional "Also in other categories: N" link when a category is selected and the query matches elsewhere | P0 |
| F29 | Dietary filter / badges | Tags in data, never shown | Tags in data (`badge`), never shown | ADD (after definitions are verified) | Badges on cards and in details, with a legend; one "Vegetarian" / "Vegan" filter chip. Blocked by decision D7 | P2 |
| F30 | Availability / sold out | None | None | ADD (data flag) | `available: false` shows "Sold out today" and disables Add; editable without code only in 3E | P2 |
| F31 | Featured | None | Homepage moods and hero only | DEFER | — | P3 |
| F32 | Paging | None (98 cards) | "Show more" (24) | IMPROVE | **No paging inside a category** (the largest has 25), so subcategory jumps always land; keep "Show more" for "All" | P0 |

**CAFE360 strengths not in PRESS'D (KEEP):**
- real routes with shareable `?category=` and `?q=`;
- SSR list hydrated in place;
- instant + server search;
- the colour-fill chips;
- the in-place details panel;
- responsive `srcset` images;
- a 0-violation axe baseline;
- 221 KB of JS;
- the brand bar's zero-menu.

---

## 5. Category and subcategory hierarchy

The exact hierarchy (8 categories, 18 subcategories, product counts) is in the data document, section 2. Points that drive the navigation design:

- **Two categories have one subcategory** (Smoothies 7, Sandwiches 8–9). For these the second row is hidden, which makes the bar 56 px instead of 108.
- **Fresh Start** (25 products, 5 subcategories) is the one that most needs row 2.
- **Uneven groups** (Teas 2, Breakfast 3, Frappe 3–4, Bowls 7) leave part-empty rows. The proposal starts each subcategory on a new row, under a compact heading of about 28 px, so the groups stay legible. Packing them continuously would save at most one row per group.
- **IDs must replace name strings:** `fresh-start/cakes-and-pastries`, not "Cakes & Pastries". This is a Phase 3A change.

---

## 6. Responsive measurements: current CAFE360 vs PRESS'D

### 6.1 Current CAFE360 (Measured; Chromium and WebKit gave identical results at all 20 sizes)

**State definitions:**
- **Folded:** browsing down; the brand bar is folded into its zero. Cards under the zero don't count as full.
- **Bar shown:** after a 40 px scroll up, with the brand bar open.
- **Top cover:** the brand bar's height. No menu controls are on screen in either state.
- **Category page:** the length of `/menu?category=hot-beverages`.
- **Whole menu:** the length with all 96 shown.

| Group | Viewport | Cols | Card W×H | Image H | Info H | Side margin | Full on landing (All / category link) | Full (+partial), folded | Full (+partial), bar shown | Top cover (bar shown) | Category page (screens) | Whole menu (screens) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| mobile | 360×800 | 2 | 159×253 | 159 | 94 | 16 | 2 / 2 | 3 (+3) | 4 (+2) | 45 | 3.3 | 17.5 |
| mobile | 390×844 | 2 | 174×268 | 174 | 94 | 16 | 2 / 2 | 3 (+3) | 4 (+2) | 49 | 3.3 | 17.5 |
| mobile | 430×932 | 2 | 194×288 | 194 | 94 | 16 | 2 / 2 | 5 (+1) | 4 (+2) | 54 | 3.2 | 16.9 |
| iPad portrait | **768×1024** | 3 | 237×272 | 177 | 95 | 19 | 3 / 3 | 8 (+4) | **9 (+3)** | 82 | 2.2 | 10.0 |
| iPad portrait | 810×1080 | 3 | 250×282 | 187 | 95 | 20 | 3 / 3 | 8 (+4) | 9 (+3) | 87 | 2.2 | 9.8 |
| iPad portrait | 820×1180 | 3 | 253×249 | 190 | 59 | 21 | 6 / 6 | 11 (+3) | 12 (+2) | 87 | 1.9 | 8.1 |
| iPad portrait | 834×1194 | 3 | 257×252 | 193 | 59 | 21 | 6 / 6 | 11 (+3) | 12 (+2) | 88 | 1.9 | 8.1 |
| iPad portrait | 1024×1366 | 3 | 317×297 | 238 | 59 | 26 | 6 / 6 | 11 (+3) | 12 (+0) | 102 | 1.8 | 8.1 |
| iPad landscape | 1024×768 | 3 | 317×297 | 238 | 59 | 26 | 0 / 0 | 5 (+4) | 6 (+3) | 85 | 3.2 | 14.5 |
| iPad landscape | 1080×810 | 3 | 335×310 | 251 | 59 | 27 | 0 / 0 | 5 (+4) | 6 (+3) | 90 | 3.2 | 14.3 |
| iPad landscape | 1180×820 | 3 | 366×334 | 274 | 60 | 30 | 0 / 0 | 5 (+4) | 6 (+3) | 91 | 3.3 | 15.1 |
| iPad landscape | 1194×834 | 3 | 370×337 | 278 | 59 | 30 | 0 / 0 | 5 (+4) | 6 (+3) | 93 | 3.3 | 15.0 |
| iPad landscape | 1366×1024 | 3 | 423×380 | 318 | 62 | 34 | 3 / 3 | 5 (+4) | 6 (+3) | 114 | 3.0 | 13.7 |
| Android | 600×960 | 2 | 279×338 | 279 | 59 | 16 | 2 / 2 | 3 (+3) | 4 (+2) | 68 | 3.5 | 18.9 |
| Android | 800×1280 | 3 | 247×279 | 185 | 94 | 20 | 6 / 6 | 11 (+3) | 12 (+0) | 86 | 1.8 | 8.2 |
| Android | **960×600** | 3 | 297×282 | 223 | 59 | 24 | 0 / 0 | 5 (+1) | **3 (+3)** | 67 | 3.9 | 17.6 |
| Android | 1280×800 | 3 | 397×359 | 298 | 61 | 32 | 0 / 0 | 5 (+4) | 3 (+3) | 89 | 3.6 | 16.6 |
| desktop | 1440×900 | 3 | 446×399 | 335 | 64 | 36 | 0 / 0 | 5 (+4) | 3 (+3) | 100 | 3.5 | 16.4 |
| desktop | 1920×1080 | 3 | 595×511 | 446 | 65 | 48 | 0 / 0 | 5 (+1) | 3 (+3) | 120 | 3.7 | 17.4 |

**Other measurements:**
- **Horizontal overflow:** none at any size in either engine.
- **Page errors and console errors:** none.
- **Touch targets** (768 and 390):
  - chips 44 px tall ✓ (narrowest 52 px, "All");
  - search field 52 px ✓;
  - "View Details" text 73×20, with an invisible hit area that extends it to about 89×44 (`::after`, inset −12/−8 px) ✓;
  - zero menu button 39×56 (iPad) and 19×27 visible on a 390 phone, with its `::after` hit area enlarged to ≥44 px ✓.
- **Readability:** card names are 15 px bold at 768 px. Below 250 px card width the name and price stack, so long names wrap to 2–3 lines.
- **Scroll distance back to the chips:** the chips end 434 px down the page (768×1024). From the end of the whole menu, that is about 10 screen-heights of scrolling up.

### 6.2 Side by side at key sizes

| Viewport | PRESS'D full (bars shown) | CAFE360 now (bar shown) | Navigation on screen while browsing | PRESS'D top cover | CAFE360 now top cover |
|---|---|---|---|---|---|
| 768×1024 | **2** (+2) | **9** (+3) | PRESS'D: categories + subcategories. CAFE360: none | 214 | 82 |
| 810×1080 | 2 (+2) | 9 (+3) | same | 214 | 87 |
| 1024×768 | 3 (+3) | 6 (+3) | same | 214 | 85 |
| 600×960 | 1 (+1) | 4 (+2) | same | 199 | 68 |
| 800×1280 | 4 (+2) | 12 (+0) | same | 214 | 86 |
| **960×600** | **0** (+3) | 3 (+3) | same | 214 | 67 |
| 1280×800 | 4 (+4) | 3 (+3) | same | 214 | 89 |
| 390×844 | 1 (+1) | 4 (+2) | same | 197 | 49 |
| Page length, iPad portrait | 27.7 screens (all 98) | 10.0 (all 96); 2.2 (one category) | | | |

**Conclusions:**
- CAFE360's density already beats PRESS'D at every phone and tablet size, except the 1280×800 landscape tablet. It is also lower on desktop (1440×900 and 1920×1080, 3 vs 4), because CAFE360 keeps 3 large columns (397–595 px cards) where PRESS'D uses 4.
- CAFE360 achieves this **without any menu navigation on screen**, so the comparison is not like for like.
- The design task is therefore to **add persistent navigation without giving back the density**.

---

## 7. Proposed tablet-first layout

### 7.1 Grid: one rule, no device detection (Recommendation)

```css
.cards {
  --min: 210px;            /* smallest usable card on tablets */
  --gap: 12px;
  gap: 18px var(--gap);
  /* As many columns as fit at --min, but never more than 4 */
  grid-template-columns: repeat(auto-fill, minmax(max(var(--min), (100% - 3 * var(--gap)) / 4), 1fr));
}
@media (max-width: 599px) { .cards { --min: 150px; } .card-img { aspect-ratio: 1; } }   /* phones: 2 columns from 312 px, 1 below */
@media (orientation: landscape) and (max-height: 720px) { .card-img { aspect-ratio: 16 / 10; } } /* short landscape */
```

**Resulting columns (Study, both engines):**

| Width | Columns |
|---|---|
| < 312 px content (small phones) | 1 |
| 360–599 | 2 |
| 600 (7–8" Android portrait) | 2 (278 px cards; 3 columns would make 182 px cards) |
| 768–834 (every common iPad portrait) | **3** |
| 800 (Android portrait) | 3 |
| 960–1920 (landscape tablets, desktop) | 4 |

**Why this approach:**
- **No device names, and one rule** instead of PRESS'D's 51 rules on `.menu-grid`.
- **It caps at 4 columns,** so desktop cards stay large: 333 px at 1440, 447 px at 1920.
- **Short landscape screens** get a flatter image, so two rows fit on 960×600.

### 7.2 Compact card (Recommendation)

```
┌───────────────────────┐
│     colour tile        │  photo (4:3; 1:1 on phones; 16:10 on short landscape)
│       + photo          │  tap = open details (pointer shortcut)
├───────────────────────┤
│ Product name that may  │  <button> = details trigger, 2-line clamp, 14–19 px bold
│ wrap to two lines      │
│ AED 26  [V]    [ Add ] │  price · verified tag · one 44×44+ control → [− 2 +]
└───────────────────────┘
```

**Removed from the card:**
- the category line, since the list is already filtered;
- the "View Details" text, since the name is now the button;
- description and ingredients, which stay in details, as today.

**Long names:** the longest are "Avocado Toast with Poached Eggs" and "Perrier Sparkling Water with Lemon" (34 characters). They take 2 lines at 235 px and are clamped with an ellipsis. The full name stays in the button's accessible name and in details.

**Without ordering:** the Add control is absent and the price row stays. The layout is identical.

**Study dimensions** (prototype, not tuned):

| Viewport | Card | Photo | Info block |
|---|---|---|---|
| 768×1024 | 235×265 | 176 | ~89 px (name 2 lines + 44 px action row) |
| 960×600 | 219×225 | 137 (16:10) | |
| 390×844 | 173×261 | | |

Collapsing the reserved second name line when a name fits on one line would save about 18 px per card.

### 7.3 Study results: minimum of 3 complete products (Study; Chromium and WebKit identical)

The prototype has the 108 px sticky menu bar (search + chips / subcategories), the grid above and the compact card. It was measured mid-catalogue with all 96 products shown.

**Column definitions:**
- **Bar folded:** browsing down; the brand bar is folded and the menu bar sits at the top. Top cover is 108 px.
- **Bar open:** after a small scroll up; the brand bar is open and the menu bar sits under it. Top cover is 153–228 px.
- **Landing:** the first screen of `/menu`.
- **"est" viewports:** CSS viewports reduced by an *assumed* browser toolbar and status-bar height. These are estimates (section 15).

| Viewport | Cols | Landing | Folded: full (+partial) | Open: full (+partial) | ≥3 with navigation visible? |
|---|---|---|---|---|---|
| 390×844 phone | 2 | 4 | 4 (+2) | 4 (+2) | ✓ |
| 360×800 phone | 2 | 4 | 4 (+2) | 4 (+2) | ✓ |
| **768×1024 iPad** | 3 | **6** | **9** (+3) | **6** (+3) | ✓ |
| 768×954 iPad, Safari est. | 3 | 6 | 9 (+0) | 6 (+3) | ✓ |
| 810×1080 iPad | 3 | 6 | 9 (+3) | 9 (+3) | ✓ |
| 810×1010 iPad, Safari est. | 3 | 6 | 9 (+3) | 6 (+3) | ✓ |
| 820×1180 / 834×1194 iPad | 3 | 9 | 9 (+3) | 9 (+3) | ✓ |
| 1024×1366 iPad Pro | 4 | 12 | 16 (+4) | 16 (+4) | ✓ |
| 1024×768 iPad landscape | 4 | 4 | 8 (+4) | 8 (+4) | ✓ |
| 1024×698 iPad landscape, Safari est. | 4 | 4 | 8 (+4) | 8 (+4) | ✓ |
| 1180×820 iPad landscape | 4 | 4 | 8 (+4) | 8 (+0) | ✓ |
| 600×960 Android | 2 | 2 | 4 (+2) | 4 (+2) | ✓ (landing 2) |
| 800×1280 Android | 3 | 9 | 12 (+3) | 9 (+3) | ✓ |
| 800×1150 Android, browser est. | 3 | 6 | 9 (+3) | 9 (+3) | ✓ |
| **960×600 Android** | 4 | 4 | **8** (+0) | **4** (+4) | ✓ (PRESS'D: 0) |
| 960×530 Android, browser est. | 4 | 4 | 4 (+4) | 4 (+4) | ✓ |
| 1280×800 Android | 4 | 4 | 8 (+4) | 4 (+4) | ✓ |
| 1280×690 Android, browser est. | 4 | 4 | 8 (+0) | 4 (+4) | ✓ |
| 1440×900 desktop | 4 | 4 | 8 (+4) | 4 (+4) | ✓ |
| 1920×1080 desktop | 4 | 4 | 8 (+4) | 4 (+4) | ✓ |

**Other study checks:**
- **Horizontal overflow:** none in the corrected study.
- **Add buttons:** 49×44 px.
- **Chips:** 44 px.

**Limitations:**
- **600×960 landing** shows 2 complete products. The other 2 cards of the first rows are partly visible, because the `h1` and lead sit above the bar. While browsing it shows 4.
- **Short landscape with the brand bar open** (960×530 est.): only one row (4) fits. An optional refinement merges the two bar rows into one (`@media (max-height: 640px)`: subcategories follow the chips in the same scrolling row), giving a 56 px bar. Not measured.

**Screenshots:** `docs/audit/menu-cafe360/screenshots/study/study-chromium-<W>x<H>-{1-landing,2-bar-folded,3-bar-open}.jpg`.

**Note:** in the study the subcategory row is a static mock ("01 Coffee / 02 Teas"). The V and VG marks are the tags in today's data, whose meaning is unconfirmed (decision D7).

### 7.4 Samsung or Android staff tablet

- **Every representative viewport meets the target** in the study (table above).
- **The 960×600 case, where PRESS'D showed no complete card:**
  - with the bar folded it shows 8 (2 rows of 4, 16:10 photos);
  - with the brand bar open, 4.
- **Assumptions to keep explicit:**
  - Nothing here requires a kitchen display.
  - The staff device would use the same menu, plus, if approved, the staff-confirmation step in section 9.5.

---

## 8. Navigation architecture: hybrid filter + subcategory jumps

### 8.1 Behaviour (Recommendation)

| Action | Result |
|---|---|
| Tap a category chip | The list **filters** to that category (as now). The URL becomes `?category=…` (as now). Row 2 shows its subcategories (if >1). The page scrolls so the first product row sits just under the sticky bar (only if the list top is above it). The count is announced in the existing `role="status"`. The chip stays filled and is scrolled into view in the strip |
| Tap "All" | All products, in menu order, with "Show more" (as now). Row 2 is hidden (one-row bar, 56 px) |
| Tap a subcategory | Smooth jump (instant under reduced motion) to that group's heading, with `scroll-margin-top` = bar height. Its link gets `aria-current="true"`. **The bars stay** |
| Scroll inside a category | IntersectionObserver marks the subcategory whose heading crossed the line under the bar. The active link is kept in view in its strip |
| Type in search | Searches **within the selected category** (current behaviour; also on the server). If the query also matches elsewhere, a line offers "Search all categories (N)". Clearing the search restores the category list. The subcategory row hides while a query is active (results are a flat list) |
| Open details | In place (as now). The bar doesn't change |
| URL deep link to a subcategory | `?category=fresh-start#fresh-start-pancakes` (or `&sub=pancakes`); the target group is scrolled to after hydration |

**Why filter + jump rather than PRESS'D's long scroll:**
- The current filter model already removes 7 of 8 categories from the page: 2–4 screens per category instead of 28.
- Subcategory jumps then work inside a short page, so a customer never scrolls through the whole menu to switch category.
- The audit's suggestion ("a hybrid where a filter shows one category with sticky subcategory chips") is confirmed as the best fit after inspecting both codebases.

### 8.2 The sticky menu bar and the global zero-menu

- **Position:**
  - `position: sticky` inside `#main`;
  - `top: var(--bar)` while the brand bar is open, `0` while it is folded (`data-nav="collapsed"`);
  - an animated `top` transition of about 0.3 s, instant under reduced motion.
- **The bar's state** is the existing single source (`lib/nav.ts`). The menu bar only follows `data-nav`; it never changes it.
- **Zero button:** while folded, the zero menu button sits at the top-right corner. The bar reserves its width as `padding-right` (measured 39–65 px depending on width), so no chip is ever under the zero.
- **Height:**
  - two 44 px rows + 6 px padding + 2 px rule ≈ 108 px;
  - one row (All, or a category with a single subcategory) ≈ 58 px;
  - PRESS'D: 214 px. Bars shown: −50% (two rows) to −73% (one row).

**Menu-specific exception, for approval.** On `/menu`, while the menu bar is stuck, a scroll up of less than one screen keeps the brand bar folded. It opens on a larger scroll up, near the top of the page, or with the zero button.
- **Effect:** the iPad then shows 9 complete products instead of 6 for most of the session.
- **Risk:** it changes an approved global behaviour, on one page. If it is refused, the result is 6 (still ≥3).
- **Site menu panel:** opening it (`data-menu`) makes the page `inert` as today. The menu bar sits under the panel (`z-index` below `.menu-panel` 59 and `.brand` 60).

### 8.3 Search in the compact bar

- **Field:**
  - the search field stays a real `<input type="search">` with a visible label (visually hidden in the bar, but `label for`);
  - 44 px tall;
  - `clamp(44px, 26vw, 260px)` wide;
  - on phones it collapses to a 44 px icon button that expands the field over the chips (Escape or blur restores).
- **Keyboard (iPad):**
  - `enterKeyHint="search"` (as now);
  - when the on-screen keyboard opens, the sticky bar remains at the top of the visual viewport (to be verified on a real iPad; section 15).

---

## 9. Ordering, customisation and cart (migration plan; implementation needs approval)

### 9.1 Business rules to preserve (Verified in PRESS'D code)

| Rule | PRESS'D implementation | Carry over |
|---|---|---|
| Base price | Product price, whole AED | Same (from the approved catalogue) |
| Add-ons | Beans +0/2/3/4/4; milk +0/5/5/5; syrup +0/5/5/5/5 | Same values, from one `drinkOptions` table (already identical in CAFE360) |
| Modes | `full` = Hot + Iced Beverages (25); `milk-only` = Protein Shakes (7); otherwise none; per-product admin override | Per-product field (data document §6); approve the list |
| Defaults | Brazil, Fresh Milk, None (all +0); a selection is never empty | Same. Required groups always have a default; nothing is "required" beyond that |
| Line price | `price = basePrice + extra`; total = Σ price × qty | Same, computed from the **current** catalogue each time (never trusted from storage) |
| Re-pricing on load | Lines are re-priced from the published menu; hidden products removed | Same |
| Instructions | 500-character note per product | Per line, ~200 characters (A9) |
| Quantity | No limit | Limit 1–20 per line (A9). Removing the last unit asks for no confirmation, but offers "Undo" for 5 s |
| Message | Items, qty, line total, details, customisation, instructions, image URL, total | Items, qty, unit and line price, options and add-ons, note, total, reference; **no image URLs**; CAFE360 name |

### 9.2 Customisation on narrow tablet cards

- **Plain products (66):** Add → stepper on the card. No dialog.
- **Customisable products (31–32):**
  - Add opens a **customisation sheet**: a bottom sheet on phones and tablets, a side panel on desktop;
  - native radio groups in `fieldset`s with `legend`s ("Coffee beans", "Milk", "Syrup");
  - each option shows "+ AED 5" in its label;
  - the note field;
  - a sticky footer with a running total and "Add to order · AED 34".
- **Why a sheet rather than the in-place panel:**
  - the panel is the size of the photo tile (235×176 px at 768), too small for 14 options;
  - a sheet keeps the in-place details concept for *information* and gives *choices* room.
- **The details panel** gets the same "Customise and add" button for these products.
- **No nested controls:**
  - the card has three sibling interactive elements: photo (pointer only), name button, Add or stepper;
  - the details panel's buttons are inside the panel region, not inside another button.

### 9.3 Quantity stepper and cart lines

**Line key = productId + canonical options + note.**
- PRESS'D keys lines by product ID only. Adding a Cappuccino with oat milk after one with fresh milk changes **both** units to oat milk and charges both at the new price (Verified: `addToCart` replaces `customization` on the existing line).
- The new key keeps each variant on its own line.

**On the card:**
- A plain product with one line in the order shows `[−] 2 [+]` in place of Add.
- The minus button at 1 removes the line.
- Each control has an `aria-label` ("Remove one Cappuccino", "Add one Cappuccino") and the quantity is announced politely.

**Customisable products on the card** show "Add" (opens the sheet) and, if any lines exist, a small "2 in order" note linking to the cart. Variants are managed in the cart, where they are distinguishable.

**The cart lists:**
- name;
- options, e.g. "Oat milk +5 · Caramel +5";
- the note;
- unit price and line total;
- stepper;
- remove;
- the overall total;
- "New order" and "Send order".

**No payments are added.**

### 9.4 Shared customer iPad

**Risks if PRESS'D's model is copied:**
- **Persistence:** its `localStorage` cart survives indefinitely, so the next customer sees the previous order, notes and language.
- **Notes:** a per-product note is reused for every later customer.
- **Sending:** a sent order stays in the cart, so it can be sent twice.

**Proposal (approval A7):**
- **New order button:** in the cart, with a confirmation ("Clear this order?"). It clears lines, notes and any in-progress customisation, and returns the menu to the default language and "All".
- **After sending:** show "Order handed to staff? Start a new order" as the primary action. **Never clear automatically.**
- **Optional idle prompt:** after N minutes without touch, ask "Still ordering?" with "Continue" and "Start new order". It never clears without a tap. Enable it only with an approved session policy.
- **Duplicate guard:** a reference number per order. Sending the same reference twice warns "This order was already sent at 14:32".
- **Storage:** one versioned key with an `updatedAt`. On a personal phone the order can persist for a day (to approve).
- **Tablet mode:** a "tablet menu mode" (e.g. a flag set once on the café iPad via a setting page) could:
  - hide site navigation;
  - enable the idle prompt;
  - change "Send order" into "Show order to staff" (section 9.5).
  It is **not to be implemented without approval**. iPadOS Guided Access (single-app lock) works with it at no cost.

### 9.5 WhatsApp ordering

- **The number:** +971 55 683 8426 is in CAFE360's `src/data/locations.ts` as the café **phone**, "confirmed by CAFE360 on 4 December 2026" (Verified). It is not confirmed as the CAFE360 **ordering** WhatsApp account (approval A4).
- **On a customer's own phone** (WhatsApp installed and signed in), `wa.me` opens a pre-filled chat. The customer still has to tap Send in WhatsApp.
- **On the shared café iPad** (Inferred):
  - **WhatsApp not installed:** `wa.me` opens a web page that asks to install the app or use WhatsApp Web.
  - **The café's own account is signed in:** the café would be messaging itself.
  - **Someone else's account is signed in:** a privacy problem.
  - So WhatsApp is **not a practical order channel from the shared iPad**.
- **Recommended workflow (approval A5):**
  1. **Personal phone:** "Send via WhatsApp" builds the message. The page says "Your order isn't confirmed until CAFE360 replies." Nothing in the UI calls it "received" or "placed".
  2. **Café iPad, tablet mode:** "Show order to staff" displays a large, readable summary with the reference, for the counter. Optionally, a QR code carries the order to the customer's own phone, where it can be sent by WhatsApp (encoded in the URL; no server needed).
  3. **Staff confirmation:** the order counts as accepted only when staff confirm (verbally, at the counter, or by WhatsApp reply). A digital "accepted" state would need a backend and order storage. That is **deferred** (it is a new service and needs approval).
- **Testing:** message text is unit-tested and the `wa.me` URL is asserted, never opened. No message is sent during testing.

---

## 10. Translation (Phase 3D; needs separate approval)

**PRESS'D's system (Verified):**

| Aspect | Detail |
|---|---|
| Languages | 12: en, it, ar (RTL), zh-CN, fr, es-MX, ko, tr, ja, ru, ml, hi |
| Content | `locales/<code>/menu.json` with 6 groups: categories 8, category taglines 8, subcategories 18, **products 98** (name, description, ingredients), customisation (beans, milk, syrup), UI strings 62 |
| Completeness | **659 strings in every locale**; every key present. Strings identical to English: 1–4 in most locales; 40–66 in fr, tr, it and es-MX (mostly proper names such as "Americano" and "Mojito"; not judged) |
| Size | 32 KB (en) to 56 KB (ml) on disk per locale |
| Loading | `loadDictionary(code)` uses a dynamic `import()`, so **only the chosen locale is downloaded** (`lib/i18n/dictionary.ts`). Text falls back to English per key |
| Persistence | `localStorage` `pressd-menu-language`; no automatic prompt (removed on purpose, commit `4d41523`) |
| RTL | `dir="rtl"` on the menu section; Arabic verified without overflow in the audit (J8) |
| Branding | The UI string "PRESS'D MENU" appears in 9 of the 12 locale files (1–3 occurrences each) |
| Scope | Client-side only. The server renders English, so search engines see English |

**Assessment:**
- **The architecture is good,** and its lazy loading already meets the performance requirement.
- **The content is tied to PRESS'D's catalogue:**
  - Macchiato rather than Matcha;
  - the estimates-era ingredient lists;
  - PRESS'D spellings;
  - the brand string.
- **Do not migrate translated product text** until the catalogue is final (3A) and someone fluent has re-checked it.
- **UI strings** can be migrated after rebranding and review.

**Recommendation:**
- **Initial set:** English and Arabic (RTL; the main second language in Dubai). Add others only on the client's request.
- **Loading:** the same per-locale dynamic import. The selected locale is stored only on personal devices; on the café iPad, reset to English on "New order".
- **Search** should also match the translated name of the selected language.

---

## 11. Dietary and nutrition

- **V and VG:**
  - 42 VG, 16 V and 39 none in CAFE360's data (40 none in PRESS'D, which also has Tuna Melt);
  - **no definition** exists in either codebase or in the client files (Verified);
  - PRESS'D's admin only restricts the values to `"" / V / VG`.
  - Their meaning (likely vegetarian and vegan) is **inferred and must be confirmed** (D7) before any badge or filter is shown.
- **Nutrition:** show only client-on-record values (31 products) until the 62 estimate sets are confirmed. Details are in data document §4.
- **Allergens:** none supplied anywhere. **Show none.** No "free-from" or health claims.
- **Ingredient visibility:** keep in details (as now). No ingredient text on cards.
- **Dietary filter (after D7):** one chip, "Vegetarian" (V + VG) or "Vegan" (VG), combined with the category filter. It is reflected in the URL (`?diet=vg`) and its legend is reachable from the bar.

---

## 12. Menu administration (Phase 3E; needs separate approval)

**PRESS'D (code-only; not exercised):**
- Overrides stored in MongoDB (`@content:menu`) on top of the code menu.
- **Per product:** name, description, price, category, subcategory, ingredients, image (from a library), alt text, tag, size, customisation mode, nutrition, hidden.
- **Categories and order:** new products and categories, renamed subcategories, reordering.
- **Workflow:** draft → preview → publish, restore.
- **Roles and checks:** role permissions; validation (unknown fields, price, nutrition limits, tags, reserved slugs, library-only images).

**What CAFE360 already has, for the Journal (Verified, `docs/journal.md`):**
- **Login:** `/studio` login with 8-hour sessions and lockout.
- **Roles:** `editor` / `publisher`, enforced on the server.
- **Storage:** a MongoDB database and a GridFS image bucket served at `/media/…`.
- **Uploads:** validated from the bytes (JPEG/PNG/WebP/GIF, 600 px minimum, 4 MB, no SVG).
- **Publishing:** draft and live versions per document; `"use cache"` tags refreshed on publish; `noindex` Studio.

**Proposal:** one Studio, with a second content type.
- **Data:**
  - collections `menu_products` and `menu_categories`, each document holding `draft` and `live` (the Journal pattern);
  - **IDs are immutable**; "delete" means `hidden` (PRESS'D rule).
- **Fields:** every field of the 3A model, plus `available`, nutrition `source` and `confirmedOn`, and an image chosen from the GridFS library with alt text.
- **Roles:** editors draft; publishers publish (prices, availability and visibility included).
- **Change log:** an audit entry per publish (who, what, when).
- **Public site:**
  - `lib/catalogue.ts` is already the single seam ("these functions are the only place that changes");
  - the menu page and the search API keep their contracts;
  - `"use cache"` with a `menu` tag, refreshed on publish.
- **If the database is unreachable at build:** fall back to the code catalogue, unlike the Journal, which builds empty. The menu must never be empty.
- **Translations** (if approved): per-locale overrides keyed by product ID.
- **Storage:** the **same** MongoDB used for the Journal; no new paid service. Atlas free-tier limits apply (512 MB); menu documents are small.
- **Before 3E:** the menu must first move to IDs and typed nutrition (3A), so the admin edits clean data.

---

## 13. CAFE360 features to preserve during migration

| Feature | How the plan preserves it |
|---|---|
| Front-end and back-end search | Unchanged rules and endpoint; the field moves into the bar |
| Real category filtering + shareable `?category=`/`?q=` | Unchanged; `#subcategory` or `&sub=` added |
| Category colour-fill animation | The same chips and `--fill` wipe, now in one scrolling row |
| In-place animated details | Unchanged; gains action buttons for orderable items |
| Palette, brutalist type, rectangular layout | No PRESS'D CSS imported; the study uses existing tokens only |
| Server-rendered list | Cards, subcategory headings and the bar are server-rendered; cart state hydrates after paint |
| Performance work | No new libraries; ordering UI lazy-loaded; images unchanged |
| Brand bar and zero-menu | The bar follows `data-nav`; one optional page-specific exception (section 8.2) |
| Reduced motion | Every new motion has a reduced path |

---

## 14. Accessibility and performance

### 14.1 Accessibility requirements for the new menu

| PRESS'D problem | CAFE360 design |
|---|---|
| `tablist` without tabs (axe critical) | Chips stay `button`s with `aria-pressed` in a labelled `group` (current pattern). Subcategory links are a `nav` with `aria-current`. No tab roles, since they don't control tab panels |
| Nested interactive card (98 nodes) | Three sibling controls; the photo tap stays `aria-hidden` (duplicate of the name button) |
| Contrast 4.44:1 | Black on the palette's light tones; the dietary badge is a black outline (study) |
| Targets under 44 px | All bar controls, Add and steppers ≥44×44 (study: 49×44); chips 44 px |
| No skip mechanism; ~420 tab stops | Today: 13 stops to the first product, 1 per card (Measured). New: about 3 per card (name, Add or −/+), still far fewer than PRESS'D's 4. A "Skip to products" link before the bar |
| Smooth scroll ignores reduced motion | All jumps and animations check `prefers-reduced-motion` (existing helper) |
| Sticky hover on iPad | All hover effects inside `@media (hover: hover)` (current CAFE360 practice) |

**Additional requirements:**
- **Live regions:** the count (existing) and order changes ("Added", "Removed", quantity).
- **Sheet and cart:** focus is kept inside while open (`<dialog>` or the existing `inert` pattern), Escape closes, and focus returns to the trigger.
- **Steppers:** each button labelled with the product. Quantity as text, not an `input`, to avoid the iPad keyboard.
- **Customisation:** `fieldset`/`legend`; price changes announced on the Save button's label.
- **Testing:** axe on every new state, plus a VoiceOver pass on a real iPad (3F).

### 14.2 Performance

| Item | Current (Measured, local, no CDN) | Plan |
|---|---|---|
| JS on `/menu` | 221 KB transferred (whole site's client code) | Cart, sheet and translations lazy-loaded; the stepper is small. Target ≤ +15 KB on first load |
| CSS | 14 KB | One grid rule set; target ≤ +4 KB |
| DOM | 1,136 nodes | Removing the meta row and adding an action row: roughly neutral |
| Images | 2.7 MB first load (iPad 2×), 4.9 MB for all 96; `srcset` on all | Keep `srcset`. Smaller cards mean the 440 px variant is chosen more often; correct `sizes` per column count |
| LCP / CLS | LCP 1.6 s (unthrottled, iPad; includes the plate loader), 3.4 s slow 4G + 4× CPU; CLS 0 | Reserve the bar's height in SSR (no shift); cart badge hydrates without layout change |
| Data | All 96 products serialised into the page | Unchanged until 3E; nutrition estimates must not be shipped to the client bundle if they are kept server-side only |
| Scroll | One IntersectionObserver per category view; `position: sticky`; no scroll listeners added (the nav's existing listener is reused) | |

### 14.3 Security advisory check (Verified)

- **The advisory:** the earlier PRESS'D project audit (`docs/PRESSD_FULL_PROJECT_AUDIT.md`) reported one high advisory, **`zod` < 4.6.6**, in the ESLint toolchain only.
- **CAFE360:** has `zod@4.6.7` (patched), via `eslint-config-next` → `eslint-plugin-react-hooks`, a development dependency.
- **`npm audit` on 2026-12-08:**
  - **0 vulnerabilities**, all dependencies;
  - **0 production vulnerabilities**.
- **Nothing to report, and nothing was upgraded.**

---

## 15. Unverified findings and limitations

- **Real devices:** none were used. Everything is headless Chromium and WebKit emulation. Real iPadOS Safari, Samsung Internet, toolbar heights, safe-area insets, the on-screen keyboard with a sticky bar, and momentum scrolling are unverified. The "Safari est." and "browser est." heights are **assumptions**.
- **Samsung model:** unknown.
- **Layout study:**
  - it is a prototype injected into the test browser;
  - card heights are untuned;
  - the subcategory row is a static mock;
  - it does not include the subcategory headings inside the list (about +28 px per group).
- **Exception (section 8.2):** not prototyped. The "bar folded" figures show its effect.
- **PRESS'D production data and admin:** not inspected (no database access).
- **WhatsApp:** not opened; no message sent.
- **Shared-iPad behaviour:** whether WhatsApp is installed or signed in on the café iPad is unknown.
- **Translations:** not re-checked for accuracy. "Identical to English" counts are mechanical.
- **Performance:** localhost, no CDN; not Lighthouse; throttling emulated.
- **Accessibility:** axe automated rules only; no VoiceOver or TalkBack.
- **The meaning of V and VG:** unconfirmed.
- **Nutrition estimates:** that the client has not confirmed them is inferred from the workbook text.

---

## 16. Required client approvals

See the roadmap (section "Approvals") for the consolidated list A1–A12 and the data decisions D1–D12 (data document §9).
