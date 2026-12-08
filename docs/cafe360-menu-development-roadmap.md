# CAFE360 Menu: Development Roadmap (Phases 3A–3F)

| | |
|---|---|
| Date | 2026-12-08 |
| Status | **Plan only. Every phase needs separate approval before implementation.** |
| Based on | `docs/cafe360-menu-feature-comparison.md` (features, measurements, design), `docs/cafe360-menu-product-data-diff.md` (data, decisions D1–D12), and the PRESS'D audit `pressd-nextjs/docs/pressd-menu-complete-audit.md` |
| Standing rules for every phase | PRESS'D stays read-only. No PRESS'D stylesheet or visual design. No new paid service or database. No dependency upgrades unless approved. No commits, pushes or deploys without approval. Staging `noindex` and robots unchanged until launch approval. No test orders or messages to the client. No generated nutrition, allergen or health claims |

---

## 1. Phase order and why it changed

The suggested order was 3A → 3B → 3C → 3D → 3E → 3F. After inspecting the code, the recommended order is:

```
3A Data + hierarchy ──┐
                      ├──► 3C Ordering + cart ──► 3D Languages + dietary ──► 3E Menu admin
3B Layout + navigation┘
3F Testing: a gate at the end of every phase, plus a full real-device pass before launch
```

**Why:**
- **3A and 3B can run in parallel.**
  - 3B's layout depends on the category and subcategory *structure*, which is the same in both projects (8 / 18).
  - 3B does not depend on prices or nutrition.
  - 3B only needs stable subcategory IDs, which is the first task in 3A.
- **3C needs both.**
  - Cart lines are keyed by product ID and priced from the approved catalogue (3A).
  - The Add control and stepper live in the compact card (3B).
- **Dietary badges move out of 3D.**
  - They need only decision D7 (what V and VG mean), not translations.
  - They can ship in 3B or 3C as soon as D7 is answered.
  - The dietary *filter* stays in 3D.
- **3E comes last.**
  - It edits the data model created in 3A.
  - It reuses Studio infrastructure that already exists.
  - Building it earlier would freeze a schema that 3A–3D still change.
- **3F is continuous:**
  - each phase ends with its own automated tests (Chromium + WebKit, the 20-viewport set);
  - real-device testing on the café's iPad and Samsung tablet happens before 3C goes live and again before launch.

---

## 2. Phase 3A: Product data reconciliation and category hierarchy

**Scope:**
1. **Read the PRESS'D production overrides.** The owner exports the published `@content:menu` from PRESS'D's MongoDB read-only. No credentials come into CAFE360. Compare the export against the code default (data document §9).
2. **Client sign-off.** Get the product list signed off and answers to D1–D12.
3. **New typed data model** (data document §2):
   - immutable category, subcategory and product IDs;
   - `subcategoryId` instead of name strings;
   - per-product `customization`, `available` and `hidden`;
   - `ingredients: null` when not supplied;
   - numeric nutrition with a `source` field;
   - `dietary` (empty until D7);
   - image `{ src, alt }`;
   - `searchAliases`.
4. **Apply the approved values:**
   - prices (D2, D3);
   - Macchiato or Matcha (D1);
   - Tuna Melt (D4);
   - Press'd Frappe (D5);
   - spelling fixes (D11);
   - the two real ingredient corrections;
   - on-record nutrition: 30 full sets + Brownies' calories.
   Estimate sets are stored as `estimate-unconfirmed` and **not shown**.
5. **Photos:**
   - Tuna Melt and the glass Piccolo, if approved;
   - prepare them the same way as the other cut-outs (WebP + 440 px variant, `product-photos.ts` entry);
   - check `frappe-pressd.webp` for old branding before any use.
6. **Labels:** "Iced Beverages" and the "Refreshing Drinks" subcategory, if approved (D9). Slugs unchanged.
7. **Build-time data check** (a Node script; no new dependency). It fails on:
   - a missing category or subcategory ID;
   - duplicate IDs;
   - a featured or hero product that is missing or hidden;
   - a nutrition value without a source;
   - a price outside 1–200;
   - an image without a size entry.

**Dependencies:** client answers to D1–D12; the PRESS'D production export (A1).

**Files and components:**

| File | Change |
|---|---|
| `src/data/categories.ts`, `src/data/products.ts`, `src/data/menu.ts`, `src/data/product-photos.ts`, `src/data/category-colours.ts` (keyed by category ID; unchanged values) | Data model and values |
| `src/lib/catalogue.ts` (`PublicProduct` gains `subcategoryId`, `dietary` and `available`; never `estimate-unconfirmed` nutrition) | Public data contract |
| `src/lib/menu-search.ts` (aliases) | Search |
| `src/app/api/products/search/route.ts` (contract unchanged; new optional fields) | Search API |
| `src/components/menu/MenuCard.tsx` (reads the new fields; no visual change) | Card |
| `src/lib/structured-data.ts` (price range recomputed automatically) | Structured data |
| `src/data/featured.ts`, `src/data/hero-products.ts` (IDs checked; names follow spelling fixes) | Homepage references |
| new `scripts/check-menu-data.mjs` | Data check |

**Client decisions:** D1–D12, A1.

**Acceptance criteria:**
- Product count, names, prices, categories, subcategories and order equal the signed-off list: 0 differences in a scripted comparison.
- No product references a subcategory by name.
- The data check passes. Search finds every product by its new and old spelling (e.g. "expresso" and "espresso").
- No customer-facing page shows an estimated or unsourced nutrition value, allergen or health claim.
- Homepage hero and moods still render, with names updated as approved.
- `/api/products/search` keeps its URL, parameters, status codes and caching.

**Risks:**
- PRESS'D production differs widely from its code. Then production wins, but every change still needs sign-off.
- The client can't confirm nutrition quickly. Then show only the 31 on-record values; the rest stays hidden.
- Changing display names changes homepage text. Check it visually.

**Testing:**
- The data-check script.
- A unit test of the search rules (node's built-in test runner, `node --test`, no new dependency).
- A Playwright smoke test (outside the project, as in this audit) of `/menu`, `/menu?category=…`, search, and the home hero and moods.

---

## 3. Phase 3B: Tablet-first layout, compact cards, hybrid sticky navigation

**Scope** (feature comparison §7–§8):
1. **Sticky menu bar:**
   - row 1: search + category chips in one scrolling row, with colour fill and `aria-pressed` kept;
   - row 2: subcategory links (only for categories with more than one), with scroll-spy and `aria-current`;
   - about 108 px (about 58 px with one row);
   - follows the brand bar's `data-nav` (under it when open, at the top when folded);
   - reserves room for the zero button;
   - never hides while products are on screen.
2. **Hybrid behaviour:**
   - a category tap filters (as now) and positions the first row under the bar;
   - a subcategory tap jumps with `scroll-margin-top`;
   - search is scoped to the category, with "Search all categories (N)";
   - no paging inside a category; "Show more" stays for All;
   - URL `?category=` and `?q=` unchanged; a subcategory deep link is added.
3. **Grid:** the single `auto-fill` / `minmax` rule capped at 4 columns:
   - 1 column on small phones, 2 on phones and 600 px;
   - 3 on every iPad in portrait;
   - 4 on landscape tablets and desktop;
   - 16:10 photos on short landscape screens.
4. **Compact card:**
   - photo (pointer shortcut);
   - name as the details button (2-line clamp);
   - price;
   - verified dietary badge (after D7);
   - room for one action control;
   - the category line and the "View Details" text removed.
5. **Compact page head** on menu tablets: smaller `h1`, the lead kept on one line.
6. **Optional:** the menu-specific brand-bar exception (A3b), and a one-row bar for heights of 640 px or less.

**Dependencies:**
- subcategory IDs (3A step 3, the first commit of 3A);
- approval A3;
- D7 for badges.

**Files and components:**

| File | Change |
|---|---|
| `src/app/(site)/menu/page.tsx` | Head size |
| `src/components/menu/MenuBrowser.tsx` | Split into `MenuBar.tsx` (search + chips), `SubcategoryNav.tsx` (row 2 + spy), and the list with subcategory groups |
| `src/components/menu/MenuCard.tsx` | Compact layout; name button |
| `src/styles/site.css` | Menu block only: `.cards`, `.card*`, `.chips`, `.menu-tools`, new `.menu-bar` / `.menu-sub` |
| `src/lib/nav.ts` | A read-only subscription to the nav state for the menu bar, or CSS keyed on `.brand[data-nav]`. For the optional exception, a page-level flag |

No other section, component or global style changes.

**Client decisions:**
- **A3:** the layout direction, from the study screenshots in `docs/audit/menu-cafe360/screenshots/study/`.
- **A3b:** the brand-bar exception on `/menu`.
- **D7:** badges.
- **D9:** labels.

**Acceptance criteria** (measured with the same definitions as this audit, Chromium and WebKit):
- **≥3 complete products with the menu bar on screen** at every tablet viewport in feature comparison §7.3, in both brand-bar states. This includes 768×1024, 810×1080, 960×600, 600×960 (while browsing) and 1280×800.
- **≥6 complete products** at 768×1024 while browsing with the brand bar open, and ≥9 with it folded if A3b is approved.
- **Landing at 768×1024:** ≥6 complete products on the first screen.
- **Bar heights:**
  - menu bar ≤ 112 px with two rows and ≤ 60 px with one;
  - total top cover with the brand bar open ≤ 200 px at 768 (PRESS'D: 214).
- **The menu bar never hides** after a category or subcategory tap, or while scrolling in either direction.
- **No overflow:** no horizontal overflow at the 20 viewports; no chip under the zero button.
- **Touch targets:** all ≥44×44 px.
- **Accessibility:** axe has 0 violations (menu, details open, a subcategory active). Reduced motion: no smooth scrolling, wipes or transitions over 0.2 s.
- **SSR:** cards and the bar are in the server HTML, with no layout shift (CLS 0 locally).
- **Performance:** JS increase ≤ 5 KB, CSS increase ≤ 4 KB.
- **Unchanged:** search (front and back), URL sharing, colour fill, the in-place details animation, and the global zero-menu (open, close, focus trap, Escape).

**Risks:**
- **Sticky inside Lenis:** smooth scrolling plus `position: sticky` behaves differently in iPadOS Safari. Test on a real device early.
- **Two sticky layers with the folding brand bar:** possible flicker during the bar's 0.3 s fold. The bar follows `data-nav` with one transition, never its own scroll listener.
- **The on-screen keyboard** with a sticky search field on iPad.
- **The exception (A3b)** changes approved global behaviour on one page, so it is optional.

**Testing:**
- Re-run `docs/audit/menu-cafe360/scripts/measure.mjs` (adapted to the bar) and `layout-study.mjs` assertions.
- Playwright journeys: category → subcategory → search → clear → details → close → another category, in both engines, at 768×1024, 960×600 and 390×844.
- axe; keyboard-only pass; reduced-motion pass.

---

## 4. Phase 3C: Ordering, customisation, quantity controls and cart

**Scope** (feature comparison §9):
1. **Order store** (`src/lib/order/`):
   - line key = product ID + canonical options + note;
   - pricing from the current catalogue only;
   - one versioned `localStorage` key (`cafe360.order.v1`) with `updatedAt`;
   - re-pricing and pruning on load;
   - hydrated after first paint (no SSR mismatch).
2. **Card control:** Add → `[− n +]` for plain products. For customisable ones, Add opens the customisation sheet.
3. **Customisation sheet:**
   - beans, milk and syrup radio groups with the existing prices;
   - per-product mode from 3A;
   - defaults selected;
   - note (A9 length);
   - running total;
   - "Add to order · AED x".
4. **Cart sheet:**
   - lines with options, add-ons, note, unit and line price, stepper and remove;
   - the total;
   - "New order" (with confirmation);
   - "Send order" or "Show order to staff" (A5).
5. **Cart button:** in the menu bar on tablets; floating on phones only when the order has items. A polite live region for changes.
6. **WhatsApp message builder:**
   - CAFE360 wording, no image URLs, an order reference;
   - the "not confirmed until staff reply" text;
   - the number from approved business data (A4), not hard-coded.
7. **Shared-device features (A7):** New order; the post-send prompt; the duplicate-send guard. Optional: the idle prompt and tablet mode (only if approved).

**Dependencies:** 3A (IDs, prices, customisation per product), 3B (card and bar), and approvals A4–A9.

**Files and components:**
- new `src/lib/order/{store,pricing,lineKey,message}.ts`;
- new `src/components/order/{AddControl,Stepper,CustomizeSheet,CartSheet,CartButton}.tsx`, the sheets lazy-loaded with `next/dynamic` or `import()`;
- `MenuCard.tsx` (control slot);
- the menu bar (cart button);
- `src/data/products.ts` (`drinkOptions` unchanged);
- the business data (WhatsApp field with a status, as in `locations.ts`).

**Client decisions:**
- **A4:** the WhatsApp number for orders.
- **A5:** the order workflow (personal phone vs café iPad; staff confirmation).
- **A6:** enable public ordering; message wording.
- **A7:** the shared-device policy (New order, idle prompt, expiry, tablet mode).
- **A8:** the customisation list per product.
- **A9:** the quantity limit (proposed 20 per line) and note length (proposed 200).

**Acceptance criteria:**
- **Prices:** every line's price equals the base price + add-ons for every combination of options (unit-tested against PRESS'D's `customizationExtra` results for the same inputs). The total equals the sum of the lines.
- **Line identity:** two Cappuccinos with different milk are two lines. Adding the same configuration again increases quantity. Changing options never re-prices other lines.
- **Stepper:** the − button at 1 removes the line; the + button stops at the limit; quantities are announced.
- **Persistence:** a refresh keeps the order. A hidden or removed product is dropped with a notice. A price change is reflected.
- **New order** clears everything after confirmation. Nothing clears without a deliberate tap (or an approved policy).
- **Message:** has every item, quantity, option, add-on, note and the total. No image URLs. The message says the order is unconfirmed. Tests assert the `wa.me` URL **without opening it**, and **no message is sent**.
- **Accessibility:** no nested interactive elements; axe 0; full keyboard and VoiceOver order flow; focus returns to the trigger after the sheets close.
- **Reduced motion:** no fly animation exists; badge bump and sheet slide are removed under reduced motion.
- **Performance:** JS added to the first load ≤ 10 KB (sheets lazy).

**Risks:**
- Customers may assume a WhatsApp hand-off is a confirmed order. Mitigate with clear wording and staff confirmation.
- Shared-device privacy. Mitigate with A7 and tablet mode.
- Prices stored in old carts. Mitigate by always re-pricing from the catalogue.

**Testing:**
- Unit tests for pricing, line keys, the message and storage migration (`node --test`).
- Playwright order journeys in both engines at 768×1024, 960×600 and 390×844: add plain, add customised ×2 variants, edit quantity, note, refresh, new order, send (URL asserted only).
- **Real iPad:** the hand-off behaviour with and without WhatsApp installed. Done by the café, with no message sent to real staff unless agreed.

---

## 5. Phase 3D: Translation and verified dietary functionality

**Scope:**
1. **Dietary badges and legend** (as soon as D7 is answered; may ship earlier with 3B or 3C). A dietary filter chip (`?diet=`) combined with category and search.
2. **Nutrition display:**
   - fat and fibre fields;
   - values shown only when `source` is on record or confirmed;
   - client-confirmed estimates switch to `client-confirmed` with a date.
3. **Languages** (if A10 is approved):
   - **start with English + Arabic** (RTL);
   - port PRESS'D's architecture (per-locale JSON loaded by dynamic `import()`, per-key English fallback, `dir` on the menu);
   - rebrand the UI strings;
   - **retranslate or re-check all product text** against the final 3A catalogue. Do not copy PRESS'D's product translations unchecked.
   - Language selector in the menu bar (44 px); stored on personal devices; reset by "New order" on the café iPad.
   - Search also matches translated names.

**Dependencies:**
- **3A** final text; **D7**;
- **A10**: the languages, and who validates them;
- **3C**, for translating customisation and cart text.

**Files and components:**
- new `src/locales/<code>/menu.json`;
- new `src/lib/i18n/` (loader, context, `dir`);
- `MenuBar`, `MenuCard`, the order components;
- `lib/menu-search.ts`.

**Client decisions:**
- **A10:** languages and validation.
- **A11:** the dietary definitions and the filter wording.
- **D6:** nutrition confirmations.

**Acceptance criteria:**
- **Bundle:** only the selected locale's file is downloaded (verified in network logs); the English page's JS is unchanged.
- **Translation coverage:** every product, category, subcategory, option and UI string has a reviewed translation, or falls back to English. No missing-key text is ever visible.
- **Arabic:** RTL with no horizontal overflow at the 20 viewports; chips and steppers mirror correctly; numbers and AED prices stay readable.
- **Dietary claims:** no badge, filter result or nutrition value without a confirmed source.

**Risks:**
- Translation quality.
- Text expansion (Malayalam and Russian were the largest in PRESS'D) breaking the compact card. Test with the longest strings.
- RTL with sticky horizontal strips.

**Testing:**
- Playwright per locale at 768×1024 and 390×844 (overflow and clamping).
- axe with `lang` and `dir`.
- A human review of each language by a fluent speaker.

---

## 6. Phase 3E: Menu administration and persistent publishing

**Scope** (feature comparison §12):
1. **Studio "Menu" section**, using the existing login, 8-hour sessions, lockout, `editor` / `publisher` roles and server-side checks.
2. **Data:**
   - MongoDB collections `menu_products` and `menu_categories` in the **existing** database;
   - draft and live per document;
   - immutable IDs; hide, never delete.
3. **Editable fields:**
   - name, description, price;
   - category, subcategory, order;
   - ingredients, nutrition (with source and date), dietary;
   - customisation mode, availability ("sold out today"), visibility;
   - image (GridFS, validated as Journal uploads are) and alt text;
   - translations, if 3D was approved.
4. **Workflow:** draft → preview (noindex, signed-in only) → publish (publishers), with restore and a change log.
5. **Public read path:**
   - `lib/catalogue.ts` reads live documents with `"use cache"` (tag `menu`), refreshed on publish;
   - if the database is unreachable at build or runtime, **fall back to the code catalogue**. The menu is never empty.
6. **Validation:** the same rules as the 3A data check, plus PRESS'D's limits (price, nutrition ranges, reserved slugs).

**Dependencies:**
- 3A model, A12;
- the Journal's `JOURNAL_MONGODB_URI` set in the deployment;
- no new service.

**Files and components:**
- new `src/lib/menu-admin/{store,validate,publish}.ts`;
- new `src/app/studio/menu/…`;
- new `src/components/studio/menu/…`;
- `src/lib/catalogue.ts` (source switch);
- `src/proxy.ts` (route protection already covers `/studio`).

**Client decisions:** **A12**: who edits and who publishes; whether prices and availability can be changed without a developer; data retention.

**Acceptance criteria:**
- **Access:** an editor can't publish (the server rejects it); an unauthenticated user gets nothing from `/studio/menu` or its actions.
- **Visibility:** a draft change is invisible publicly until published; publishing appears on `/menu` and in the search API without a redeploy.
- **Rejected input:** invalid prices, unknown IDs, oversized or non-image uploads and SVG are refused.
- **Resilience:** with the database unreachable, `/menu` serves the code catalogue.
- **Change log:** every publish is recorded (who, what, when).
- **No rich-text injection:** fields are plain text or allow-listed structures.

**Risks:**
- **Schema drift** between code data and the database. Mitigate with one validator used by both.
- **Free-tier storage limits:** images are the main cost; the menu is about 100 small documents.
- **Accidental price changes.** Mitigate with the publisher role and a preview that shows price differences.

**Testing:**
- Unit tests for validation and the publish merge.
- An end-to-end test against a **local, temporary** MongoDB (as for the Journal), deleted afterwards.
- Role tests.
- Fallback test with the database stopped.

---

## 7. Phase 3F: Full responsive, accessibility, performance and real-device testing

**Scope:** runs at the end of each phase (automated), plus two real-device sessions: before 3C goes live, and before launch.

**Automated** (each phase; Playwright 1.64.1 outside the project, Chromium + WebKit):
- the 20-viewport measurement (complete cards with the bar on screen, cover heights, overflow, touch targets);
- the journeys;
- axe;
- a reduced-motion pass;
- `next build` + lint + type check;
- loading checks (unthrottled and slow 4G + 4× CPU);
- `npm audit` (reported, not auto-fixed).

**Real devices:**
- **The café's customer iPad** (model and iPadOS version to be recorded):
  - portrait and landscape;
  - Safari, and the Home Screen web app if used;
  - Guided Access if used;
  - the keyboard with sticky search;
  - VoiceOver;
  - the shared-device flow (A7);
  - the WhatsApp hand-off behaviour without sending to real staff.
- **The Samsung staff tablet:** Samsung Internet and Chrome; TalkBack; landscape at the device's real height.
- **One iPhone and one Android phone.**

**Acceptance criteria:**
- every phase's own criteria;
- **≥3 complete products** with navigation visible on the café's actual iPad in its normal orientation, measured on screen;
- **no blocking accessibility issue** in VoiceOver and TalkBack;
- **no regression** in the homepage, Our Story, Journal or loader;
- **staging `noindex` unchanged** until launch approval.

**Risks:** access to the physical devices (A13).

---

## 8. Approvals

**Data decisions D1–D12** are in `docs/cafe360-menu-product-data-diff.md` §9:
- D1–D5: Macchiato or Matcha, Spanish Latte price, sandwich price, Tuna Melt, Press'd Frappe.
- D6: nutrition confirmations.
- D7: what V and VG mean.
- D8: customisation per product.
- D9: labels.
- D10: photos.
- D11: spellings.
- D12: allergens.

| # | Approval | Needed for | Recommendation |
|---|---|---|---|
| A1 | Authoritative catalogue; read-only export of PRESS'D production overrides by the owner | 3A | Client sign-off on one product list; start from PRESS'D's newest data |
| A2 | Product decisions D1–D12 | 3A | See the data document |
| A3 | Tablet layout: grid rule, compact card, sticky menu bar (study screenshots) | 3B | Approve |
| A3b | On `/menu`, keep the brand bar folded while the menu bar is stuck (small scroll-ups don't open it) | 3B (optional) | Approve if 9 products (rather than 6) matter more than global consistency |
| A4 | WhatsApp number for **CAFE360 orders** (+971 55 683 8426 is confirmed only as the café phone) | 3C | Confirm in writing |
| A5 | Order workflow: WhatsApp from personal phones; "Show order to staff" (and optional QR hand-off) on the café iPad; staff confirmation | 3C | Approve; defer any order backend |
| A6 | Enable public ordering; message wording | 3C | — |
| A7 | Shared-device policy: New order, post-send prompt, duplicate guard, optional idle prompt, storage expiry, tablet mode | 3C | New order + post-send prompt + duplicate guard now; idle prompt and tablet mode optional |
| A8 | Customisation list per product (teas, frappes, V60 and Cold Drip, shakes) | 3A / 3C | Client to tick per product |
| A9 | Limits: quantity per line (20), note length (200) | 3C | — |
| A10 | Languages and who validates them | 3D | English + Arabic first |
| A11 | Dietary definitions, badge text, filter | 3B–3D | Needs D7 |
| A12 | Menu admin: who edits and publishes; storage in the existing MongoDB | 3E | Reuse Studio; no new service |
| A13 | Access to the café's iPad and Samsung tablet for testing; their models | 3F | Before 3C goes live |

---

## 9. Implementation prompt notes (for whoever writes the phase prompts)

- **Measurement definitions** to reuse verbatim: feature comparison §2 and the header of `docs/audit/menu-cafe360/scripts/measure.mjs` (complete card, top cover, folded and open states).
- **Baselines to beat:**
  - feature comparison §6.1 (current CAFE360);
  - §6.2 (PRESS'D);
  - §7.3 (study targets).
- **Do not:**
  - import `pressd-nextjs/app/globals.css` or PRESS'D components;
  - use device detection;
  - add `!important` layers;
  - copy the fly-to-cart animation or the "In Cart ✓" re-add behaviour;
  - show estimate nutrition;
  - open `wa.me` in tests.
- **Keep unchanged unless the phase says otherwise:**
  - `lib/menu-search.ts` rules;
  - `/api/products/search` contract;
  - `?category=`/`?q=`;
  - the chip colour fill;
  - `MenuCard`'s in-place panel animation;
  - `BrandBar` / `lib/nav.ts` behaviour;
  - every non-menu section.
