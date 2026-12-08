# CAFE360 Menu: Complete Enhancement and PRESS'D Feature Migration

| | |
|---|---|
| Date | 2026-12-08 |
| Status | **Implemented and tested locally. Not committed, not pushed, not deployed.** |
| CAFE360 base | `main` at `cc4c48e`, with uncommitted changes listed in section 25 |
| PRESS'D source | `~/Documents/pressd-nextjs` at `c1218c3`, **read only**. Its tracked files are unchanged. Its production database was not contacted. |
| Planning documents | `docs/cafe360-menu-feature-comparison.md`, `docs/cafe360-menu-product-data-diff.md`, `docs/cafe360-menu-development-roadmap.md` |
| Evidence | `docs/audit/menu-cafe360/`: `implementation-results.json`, `implementation-matrix-chromium.json`, `implementation-matrix-webkit.json`, `implementation-perf-a11y.json`, `whatsapp-message-example.txt`, `screenshots/implementation/` (15 screenshots), test scripts in `scripts/` |

**Test environment.** Production build (`next build`, then `next start` on port 3399, stopped afterwards). Playwright 1.64.1, with Chromium (headless shell 1255) and WebKit (2370). WhatsApp requests were blocked in every test, so no message was sent.

---

## 1. Implementation summary

The work was done in the six stages the brief set out:

| Stage | Delivered |
|---|---|
| 1. Data | The catalogue was regenerated from the PRESS'D data by a repeatable script:<br>• Tuna Melt and Macchiato restored.<br>• PRESS'D prices adopted.<br>• Corrected names.<br>• 8 categories and 18 subcategories, with stable IDs.<br>• Confirmed nutrition only.<br>• V/VG tags removed.<br>• Two new photo cut-outs. |
| 2. Layout | A sticky menu bar, about 96 px tall: search, the colour-fill category chips, language, cart, and a row of subcategory links that follows the scroll.<br>• The bar moves up when the site bar folds into its zero, and keeps clear of the zero.<br>• One grid rule gives 3 columns on every upright iPad, 4–6 on wider screens and 2 on phones.<br>• Products are grouped under subcategory headings.<br>• The details overlay is faster: a masked reveal of about 0.3 s. |
| 3. Ordering | • Add, and − qty + steppers on cards.<br>• A customisation dialog: beans, milk and syrup at PRESS'D prices, plus special instructions.<br>• A cart drawer with edit, remove, stepper, subtotals and total.<br>• Lines are identified by product, options and note.<br>• Saved in the browser and re-priced from the menu on every load. |
| 4. WhatsApp | A centralised, configurable number. An itemised English message with CAFE360 branding. An encoded wa.me link. A fallback that shows the order summary and copies it. The cart is never emptied automatically. |
| 5. Languages | • All 12 PRESS'D languages, with a selector in the menu bar.<br>• Translations are keyed by ID and loaded only when chosen.<br>• English fallback. The choice is remembered.<br>• Arabic is right to left.<br>• Search covers both languages, in the browser and on the server. |
| 6. Testing | • 26 viewports in both engines.<br>• 32-step ordering journey in both engines.<br>• All 12 languages checked.<br>• axe on the menu and every dialog.<br>• Performance compared with the Phase 2 audit.<br>• Production build, TypeScript and ESLint. |

**Unchanged:**
- The homepage components, the carousel and both loading animations.
- WE ARE, WHAT'S YOUR MOOD and the Bento grid.
- Our Story, Journal and Visit Us.
- The logo, fonts and global navigation code: `BrandBar.tsx` and `lib/nav.ts` were not edited. The menu bar only reads the site bar's `data-nav` state through CSS.
- robots/noindex.

There is **one visible knock-on effect**: the homepage carousel and mood section print product names from the menu data, so they now read **"Avocado"** instead of "Avacado" (section 6).

---

## 2. Final product count

| | Count |
|---|---|
| Products in `src/data/products.ts` | **98** |
| Shown on the menu | **97** |
| Hidden | 1: `press-d-frappe` (its name is a PRESS'D brand name; it stays hidden until it has a CAFE360 name, as before) |
| Duplicate IDs | 0 (checked by the migration script) |

## 3. Categories and subcategories

**8 categories and 18 subcategories**, in PRESS'D's order. Each is linked by an explicit ID (`categorySlug` and `subcategoryId` on every product).

| Category (`slug`) | Subcategories (`id`) |
|---|---|
| Fresh Start (`fresh-start`) | Breakfast, Bowls, Salads, Pancakes, Cakes & Pastries |
| Hot Beverages (`hot-beverages`) | Coffee, Teas |
| Iced Beverages (`ice-beverages`) | Iced Coffee, Frappe |
| Protein Shakes/Bars (`protein-shakes-bars`) | Protein Shakes, Protein Bars |
| Smoothies (`smoothies`) | Smoothies |
| Fresh Juices (`fresh-juices`) | Cold Press, Mocktails |
| Refreshing Drinks (`refreshing-drinks`) | Iced Teas, Mojitos, Refreshing Drinks |
| Sandwiches (`sandwiches`) | Sandwiches |

The label changed from "Ice Beverages" to **"Iced Beverages"** (PRESS'D's label). The slug `ice-beverages` is unchanged, so existing links keep working.

## 4. Restored products

| Product | ID | Price | Notes |
|---|---|---|---|
| **Tuna Melt** | `tuna-melt` | AED 39 | New photo cut-out. Nutrition 838 kcal, 48 g protein, 64 g carbohydrates (client's printed menu) |
| **Macchiato** | `macchiato` | AED 24 | Replaces CAFE360's "Matcha" (AED 26). The photo `hot-matcha-new.webp` shows an espresso marked with foam, so the photo now matches its name. `matcha` no longer exists, and nothing referenced it |

## 5. Pricing corrections

| Product | Was | Now |
|---|---|---|
| Spanish Latte | 24 | **26** |
| All 8 sandwiches (Beef Pastrami, Chickado, Halloumi Avocado, Halloumi Pesto, Labneh, Melted Cheese, Smoked Salmon, Smoked Turkey) | 38 | **39** |
| Matcha (26), replaced by Macchiato | — | **24** |

- All prices are whole dirhams (AED).
- Add-on prices are exactly PRESS'D's:
  - **beans:** Brazil 0, Honduras 2, El Salvador 3, Hamasho 4, Decaf (Colombia) 4;
  - **milk:** Fresh 0; Oat, Almond and Coconut 5;
  - **syrup:** None 0; Caramel, Hazelnut, Vanilla and Pistachio 5.
- The migration script fails if Spanish Latte isn't 26 or any sandwich isn't 39.

## 6. Image corrections and other data corrections

**Images:**

| Change | Detail |
|---|---|
| Tuna Melt photo | `public/images/menu/sandwich-tuna-melt.webp` (900×429, 70 KB) and `-440.webp`. Made from the PRESS'D photo: Apple Vision foreground mask, then the plate removed, then trimmed. Same treatment as the existing cut-outs |
| Piccolo's own photo | `hot-piccolo-glass.webp` (660×834, 59 KB) and `-440.webp`. A full glass with no logo, so it stands on its own (`rise: false`). Piccolo no longer shares `hot-piccolo.webp` |
| Macchiato | Keeps `hot-matcha-new.webp`, which shows a macchiato |
| Unchanged, client to check | Cortado and Flat White still share `hot-piccolo.webp`. The filenames for Cafe Latte, Spanish Latte and Walnana don't match the product names (the photos themselves were not judged) |

All other approved CAFE360 photos were kept, matched by product ID.

**Names and ingredients:**
- **Corrected display names (IDs unchanged):** Avocado Toast ×3, Chicken Caesar, Tabbouleh Salad, Espresso, Iced Latte, Ruby Antioxidant Blend.
- **Ingredients:**
  - Avocado Toast with Green Olives now has the PRESS'D description and list (no labneh).
  - Energy Booster now has its 5 ingredients.
  - **20** one-item "ingredient lists" that only repeated the description were dropped rather than shown as ingredients: the coffees, cakes, waters and others. Their translations were dropped too.

## 7. Nutrition migration

- Every figure in the client workbook (`PRESSD_Nutritional_Information_Updated (1).xlsx`) is now in `src/data/nutrition-records.ts`. Each record has its value, unit (kcal, g, per serving), source, status, confidence and the client's remark.
- That file is `server-only` and is not shown on the site.
- The menu shows **only** `verified` values, copied into `products.ts` as numbers.
- **Display:**
  - On the card, one line, e.g. "838 kcal · 48 g protein · 64 g carbs", which fits a 3-column iPad card.
  - In the details overlay, a "Nutrition (per serving)" list.
  - Fat is supported but no fat figure is confirmed, so none is shown.
- A blank is never shown as zero.
- **No V/VG tags or dietary claims** appear anywhere, and there is no dietary filter.

## 8. Verified and unconfirmed nutrition counts

| Status | Products | Shown |
|---|---|---|
| **Verified** (client's printed menu) | **29** | Yes. Brownies shows calories only (355 kcal) |
| Unconfirmed: Ruby Antioxidant Blend (only on an earlier printed menu) | 1 | No |
| Conflict: Watermelon (180 kcal on the website, 30 kcal on the printed menu) | 1 | No |
| Estimate ("blue italic … ESTIMATES, not lab results") | 62, plus Brownies' macros | No |
| Not filled (Ice and Shake, both Build Your Own products, Vitamin Well Upgrade, C4 Energy Drink) | 5 | No |
| **Total** | **98** | 29 |

- The 29 shown values equal the workbook and the PRESS'D data exactly. The script compares them: 0 mismatches.
- CAFE360's 9 older values that disagreed with the printed menu (e.g. Chickado 1,261 vs 1,971 kcal) are gone.
- **Workbook note:** the "Nutrition Data Available" sheet still lists sandwich prices as 38. Prices were taken from PRESS'D, not from that sheet.

## 9. Responsive grid

There is one rule, in `src/styles/site.css` under `.cards`, with no device sizes in it:

```css
grid-template-columns: repeat(auto-fill, minmax(max(196px, (100% - 5 * var(--gx)) / 6), 1fr));
/* ≤ 599px: two columns */
```

This means:
- as many columns of at least 196 px as the content width allows;
- never more than 6;
- 2 on phones.

| Width | Columns |
|---|---|
| 320–599 (phones, 600 px Android) | 2 |
| 744–834 (iPad portrait), 800 (Android) | **3** |
| 960, 1024–1080 | 4 |
| 1133–1280 | 5 |
| 1366 and wider | 6 |

- Card text sizes follow each card's own width (container units), so the type suits every column count.
- On cards under 205 px wide, the Add button becomes a "+" icon.
- **No horizontal overflow** at any of the 26 viewports, in either engine.

## 10. Product visibility on tablets

Measured when landing on Fresh Start (`/menu?category=fresh-start`): the page glides so the products start just under the bar, and the site bar folds away. **Full** means a card is entirely visible; **part** means at least part of it is.

| Viewport | Columns | Card (w×h px) | Bar (px) | Full | Part |
|---|---|---|---|---|---|
| iPad mini 744×1133 | 3 | 231×287 | 96 | 9 | 10 |
| iPad 768×1024 | 3 | 237×293 | 96 | 6 | 9 |
| iPad 810×1080 | 3 | 250×306 | 96 | 6 | 9 |
| iPad Air 820×1180 | 3 | 253×309 | 96 | 9 | 9 |
| iPad Pro 11 834×1194 | 3 | 257×313 | 96 | 9 | 9 |
| iPad Pro 12.9 1024×1366 | 4 | 235×291 | 96 | 10 | 14 |
| iPad Pro 13 1032×1376 | 4 | 237×293 | 96 | 10 | 14 |
| 1133×744 landscape | 5 | 205×264 | 96 | 3 | 8 |
| 1024×768 landscape | 4 | 235×291 | 96 | 3 | 7 |
| 1080×810 landscape | 4 | 248×304 | 96 | 3 | 7 |
| 1180×820 landscape | 5 | 214×271 | 96 | 3 | 8 |
| 1194×834 landscape | 5 | 216×273 | 96 | 3 | 8 |
| 1366×1024 landscape | 6 | 204×263 | 96 | 9 | 10 |
| 1376×1032 landscape | 6 | 205×264 | 96 | 9 | 10 |
| Android 600×960 | 2 | 279×333 | 96 | 3 | 5 |
| Android 800×1280 | 3 | 247×303 | 96 | 9 | 10 |
| Android 960×600 | 4 | 220×277 | 96 | 3 | 7 |
| Android 1280×800 | 5 | 232×289 | 96 | 3 | 8 |

**Reading the table:**
- Fresh Start opens with Breakfast, which has **3 products** followed by the Bowls heading. That caps the "full" count on short landscape screens: the second row is the next section, partly visible.
- In the middle of the catalogue, a landscape iPad shows 2 full rows of 4–5.
- **Compared with the Phase 2 audit at 768×1024:** before, there were 3 columns with no sticky navigation. Now there are 3 columns, and the 96 px bar is always available. That is 12 px less than the 108 px prototype in the layout study.

## 11. Sticky navigation

**Structure (`MenuBrowser.tsx`):**
- **Tablets and desktop:** row 1 is search, then the category chips (scrolling sideways), then language and cart. Row 2 is the subcategory links.
- **Phones:** search with language and cart, then the chips, then the subcategory links (146 px in total).

**Global bar:**
- While the site bar is open, the menu bar sits below it (`top: var(--bar)`).
- When the site bar folds into its zero, the menu bar slides to `top: 0` in step with it (0.38 s) and leaves room on the right for the zero.
- This uses only CSS (`html:has(.brand[data-nav="collapsed"])`). Global navigation code is unchanged.
- Measured at 768: cart ends at x = 699, zero starts at 709; at 390: 344 and 354; at 1920: 1807 and 1817.
- z-index: menu bar 40, under the site bar (60) and the site menu (59).

**Categories:**
- A category filters the list, scrolls to the start of its products, and adds a history entry (`?category=`). Back and Forward move between categories.
- Choosing the current category again returns to its start.

**Subcategories:**
- A subcategory glides to its section, just under the bar. This was measured at 12 px, and works going up as well.
- It updates the address without a new history entry (`&section=`), and moves the focus to the section heading.

**Scroll-spy:**
- The current section is underlined in the subcategory row, and the row keeps it in view.
- At the page end, the last section counts as current. This was a bug found in testing and fixed.

**Refresh:** returns to the start of the category, or of the section given in the address.

**Search:**
- Typing filters at once and keeps the address in step (`&q=`, without a new history entry).
- If you are scrolled down, typing brings the results back under the bar.
- The server confirms the result as before.

**Scrolling engines:** Lenis is used on desktop, native scrolling on touch screens and with reduced motion, through the existing `scrollToY`.

**Sideways rows:** the chips and subcategory rows fade at whichever edge has more to scroll, in either reading direction (`useEdges.ts`).

## 12. Details overlay

- The colour layer still rises over the photo inside the tile, so the card keeps its size.
- **Open:** a masked reveal (`clip-path`) of 0.32 s (`power3.out`), with the content fading up after 0.08 s. Previously 0.55 s plus 0.45 s.
- **Close:** 0.26 s. Previously 0.45 s.
- **Reduced motion:** a 0.16 s fade.
- The close button follows the reading direction (`inset-inline-end`).
- **Content (all translated):**
  - category / subcategory, name, price and size, description;
  - "What's inside";
  - "Nutrition (per serving)", confirmed values only;
  - options with their extra prices.

## 13. PRESS'D ordering features migrated

| PRESS'D feature | CAFE360 |
|---|---|
| Add to cart from the card | Yes: Add, then − qty + |
| Customise drinks (beans, milk, syrup) at PRESS'D prices | Yes, same options, prices and per-product rule |
| Milk-only for protein shakes | Yes |
| Comment / special instructions (500 characters) for every product | Yes |
| Cart drawer: lines, stepper, total | Yes, plus edit, remove, unit price and line subtotal |
| Cart saved in the browser, re-priced on load, hidden products dropped | Yes, with stricter checks (section 15) |
| WhatsApp order with an itemised message | Yes, CAFE360 branded (section 18) |
| 12 languages with a selector | Yes (section 19) |

**Not migrated, on purpose:**
- the PRESS'D frontend architecture and stylesheet;
- the PRESS'D admin;
- images or URLs in the message;
- product keys that ignore the options (the bug described in section 17).

## 14. Customisation

`ItemDialog.tsx` is a native modal `<dialog>`: it traps focus, Escape closes it, and focus returns afterwards.

| Product type (`customization` in the data) | Dialog offers |
|---|---|
| `full`: every Hot and Iced Beverage (25 products, including teas and frappes, as PRESS'D did) | Coffee beans, milk, syrup, special instructions, quantity |
| `milk-only`: Protein Shakes (7) | Milk, special instructions, quantity |
| `none`: everything else | Special instructions and quantity (the "Comment" link on the card) |

- Choices are radio groups that look like the menu's chips. Extra prices are shown on each choice.
- The button shows the live total, e.g. "ADD TO ORDER · AED 72".
- The same dialog edits an existing cart line ("Save changes").
- No option or price was invented. The rule that gives teas and frappes coffee-bean choices is PRESS'D's, and is listed for the client in section 26.

## 15. Cart architecture and persistence

| Part | File |
|---|---|
| Pure logic: line identity, tidying, prices, merge, quantity, edit, restore | `src/lib/order/cart.ts` (no browser or React code) |
| Store: `useSyncExternalStore`, `localStorage` key `cafe360-cart-v1`, kept in step across tabs | `src/lib/order/store.ts` |
| Message and wa.me link | `src/lib/order/message.ts` |
| Number | `src/data/ordering.ts` |

**What is stored:** only `{ id, qty, options?, note? }`. **Prices are never stored.** They are read from the current menu every time.

**On every read, each line is checked:**
- the product exists and is shown;
- each option exists for that product;
- quantity is a whole number from 1 to 99;
- the note is tidied and at most 500 characters.

Broken lines are dropped, and equal lines are merged.

**Tested:**
- a stored line with a fake `price: 1` was priced at the real AED 39;
- an unknown product was dropped;
- a negative quantity was dropped.

**Other behaviour:**
- The server and the first render see an empty cart, so there is no hydration mismatch. The saved cart appears right after.
- Changing language never touches the cart. This was tested in all 12 languages: total AED 97 each time.
- **Nothing clears the cart automatically.** Opening WhatsApp doesn't. "New order" asks first, with "Clear cart" or "Keep my order".
- All sums are whole dirhams: exact integer arithmetic.

## 16. Quantity steppers

- **On a card:** Add puts one standard product in the cart, and the button becomes − qty +. Taking it to 0 removes the line and brings Add back.
- **"n in cart" badge:** if the same product is also in the cart with options or a note, the photo shows "n in cart" with the product's total.
- **In the cart and the dialog:** the same stepper. In the cart, 0 removes the line; in the dialog, the minimum is 1.
- **Accessibility:**
  - buttons are labelled "Add one {name}" and "Remove one {name}";
  - the group is labelled "Quantity of {name}";
  - the number is announced (`aria-live`);
  - + is disabled at 99.

## 17. Variant pricing bug: verified fixed

**The bug:** PRESS'D keyed cart lines by product ID alone, so adding a second variant of the same drink replaced the first, and could charge the wrong price.

**The fix:** CAFE360 keys a line by product ID, beans, milk, syrup and note.

**Journey test (Chromium and WebKit):**

| Step | Result |
|---|---|
| 2 Tuna Melt | AED 78 |
| 2 Flat White: Honduras +2, Oat +5, Hazelnut +5, note "Extra hot, please" | 2 × 36 = **AED 72** |
| 1 standard Flat White, added from the card | **its own line**, AED 24 |
| Total | **AED 174** ✓ |
| Edit the custom line to Fresh Milk | 2 × 31 = AED 62, total **164** ✓ |
| One Tuna Melt less | total **125** ✓ |
| Reload | all lines kept, prices recomputed ✓ |

The card badge showed "3 in cart" for Flat White.

## 18. WhatsApp order message

**Number:**
- `+971 55 683 8426` (`971556838426`), the café's published number;
- set in one place, `src/data/ordering.ts`;
- can be changed at build time with `NEXT_PUBLIC_ORDER_WHATSAPP` (digits only, checked).

**Link:** `https://wa.me/971556838426?text=<encodeURIComponent(message)>`. It opens in a new tab (`rel="noopener noreferrer"`). The visitor sends it themselves.

**Wording:**
- The message is in English for the staff, whatever language the menu is in. Product names are in English, and a "Menu language:" line is added when it isn't English.
- It never says the order was received.
- The cart says: "Your order is confirmed only when CAFE360 replies."
- No PRESS'D text and no image URLs.

**If WhatsApp can't open:** "WhatsApp didn't open? Show the order" shows the full message, with "Copy order". The cart stays as it is (tested by blocking wa.me: 4 items before and after).

**Example** (`docs/audit/menu-cafe360/whatsapp-message-example.txt`, generated by the test):

```
Hello CAFE360, I would like to place an order:

1. 1 × Cookies & Cream — AED 43
   Milk: Almond Milk (+AED 5)
2. 2 × Dates Me — AED 76
   Milk: Fresh Milk
   AED 38 each
3. 1 × PB & J — AED 38
   Milk: Fresh Milk

Items: 4
Total: AED 157

Sent from the CAFE360 online menu. Please reply to confirm my order.
```

With options and a note, a line looks like:

```
2. 2 × Flat White — AED 72
   Beans: Honduras (+AED 2), Milk: Oat Milk (+AED 5), Syrup: Hazelnut (+AED 5)
   AED 36 each
   Note: Extra hot, please
```

## 19. Languages: exactly 12

The selector order puts the languages most likely in the UAE first:

| # | Code | Language | Name in the selector | Direction |
|---|---|---|---|---|
| 1 | en | English | English | LTR |
| 2 | ar | Arabic | العربية | **RTL** |
| 3 | hi | Hindi | हिन्दी | LTR |
| 4 | ml | Malayalam | മലയാളം | LTR |
| 5 | ru | Russian | Русский | LTR |
| 6 | zh-CN | Chinese (Simplified) | 简体中文 | LTR |
| 7 | fr | French | Français | LTR |
| 8 | it | Italian | Italiano | LTR |
| 9 | es-MX | Spanish (Mexico) | Español (México) | LTR |
| 10 | tr | Turkish | Türkçe | LTR |
| 11 | ko | Korean | 한국어 | LTR |
| 12 | ja | Japanese | 日本語 | LTR |

**Where the language applies:**
- The menu page only. The `lang` and `dir` attributes are set on the menu container, so the site bar, the wordmark and the footer are never mirrored. The test confirmed the site bar stays LTR.

**Storage and loading:**
- The choice is kept in `localStorage` (`cafe360-menu-language`).
- Each language is a separate file (`src/locales/<code>.json`, 28–52 KB), fetched only when chosen.

## 20. Translation coverage

The migration (`scripts/migrate-pressd-locales.mjs`) carried over, keyed by ID:
- category names and taglines;
- subcategory names;
- option names;
- all **97** shown products (name, description, ingredients);
- the 40 PRESS'D interface strings CAFE360 uses.

| | Coverage per language |
|---|---|
| Interface strings | **80 / 80** in all 12 |
| Products (other than English) | **97 / 97** in all 11 |
| Categories, subcategories, options | Complete in all 12 |
| Raw keys or `{placeholders}` on screen (tested in every language, with the cart open) | **0** |
| PRESS'D branding | **0**. The "PRESS'D MENU" eyebrow and the Press'd Frappe entry were not carried over |

**English fallback:** any missing string falls back to English per key, then to the data itself, so a raw key can never show.

**40 new interface strings, needing native review:**
- CAFE360 needed 40 strings PRESS'D never had (search, sections, nutrition labels, edit/remove, New order, the order note, etc.).
- They were written for all 11 languages as part of this work, **not by native speakers**.
- They are listed in `NEW_UI` in the migration script for review.

**Multilingual search:**
- English text and the chosen language's text are both searched, in the browser and on the server (`/api/products/search?…&lang=ar`). Unknown languages are refused with 400.
- Tested in the browser: "لاتيه" and "latte" both find the lattes while in Arabic.
- Tested on the server: "سلمون" with `lang=ar` finds both salmon products, and finds nothing without it.

**Long names:** in Malayalam (the longest), no product name, price, button or link extends beyond its card.

## 21. Arabic RTL

**Tested (journey steps 22–30, axe, and screenshot `14-arabic-rtl-820x1180.png`):**
- `dir="rtl"` and `lang="ar"` are set on the menu only.
- The menu bar, chips, subcategory row, cards, overlay, dialogs and cart all mirror. The cart drawer opens from the left. Chip colour fills run from the right.
- Prices read "د.إ 39".
- The phone number stays LTR inside the Arabic sentence (`<bdi>`).
- The CAFE360 wordmark and site bar are **not** mirrored.
- Arabic, Hindi and Malayalam headings get normal letter spacing and taller lines, so letters join and marks aren't clipped.

## 22. Accessibility

**axe-core 4.13, 0 violations in:**
- the menu;
- the open details overlay;
- the customisation dialog;
- the cart;
- the language dialog;
- the Arabic menu.

The only finding anywhere is "region" (moderate) on the **site-wide loader** (`.loader`). It existed before, is outside the menu, and was left alone.

**Implementation:**
- Dialogs are native `<dialog>` (focus trap, Escape, focus return).
- The category chips use `aria-pressed`; the current subcategory uses `aria-current`.
- The item count is a live region.
- Card buttons are described by the product name.
- Focus moves to the section heading after a subcategory jump.
- There are visible focus rings.
- Reduced motion is respected: no glide, no slide-ins, short fades.

**Keyboard cost:**
- Each card now has three controls (Add, View Details, Customize/Comment), instead of one.
- That makes 331 tab stops on the full menu (it was 45).
- There are 33 stops before the first product (it was 13), because of the category and subcategory rows.
- The subcategory row is the shortcut through the list.

## 23. Performance compared with the audit

Same script and settings as the Phase 2 audit (`perf-a11y.mjs`, production build):

| 768×1024 | Before (audit) | After |
|---|---|---|
| JS (KB transferred) | 221 | 231 |
| CSS | 14 | 17 |
| HTML | 19 | 24 |
| Images, first view | 2,684 | 2,874 |
| Images, after scrolling every product | 4,905 | 5,031 |
| DOM elements | 1,136 | 1,741 |
| CLS | 0 | 0.004 (slow 4G: 0.007) |
| Lazy-loaded images with `srcset` | 97 / 96 | 98 / 97 |

- **Load and LCP aren't a valid comparison.** In both runs, the loader animation decides them, and they swing widely from run to run: the audit's own phone and iPad load times were 3,321 and 196 ms; now they are 173 and 6,574 ms.
- **Fast first paint:** FCP is 36 ms at 768×1024 and 516 ms on slow 4G with a 4× CPU slowdown.
- **Language files:** they cost nothing until chosen.
- **Remaining gap:** nothing was added beyond the new features themselves.
  - Shown products: 96 → 97.
  - New photos: about 130 KB at full size.

## 24. Build and regression results

| Check | Result |
|---|---|
| `next build` (production) | Passes. `/menu` is still static (○); `/api/products/search` dynamic (ƒ) |
| `tsc --noEmit` | 0 errors |
| ESLint (`src`, the two migration scripts) | 0 errors, 0 warnings |
| Hydration warnings and console errors | None: journey (both engines), 26-viewport matrix (both engines), all 12 languages, homepage, Our Story, Visit Us, Journal |
| Horizontal overflow | None, at any viewport, in either engine |
| Search API | Responds as before. Duplicate parameters → 400. Unknown category or language → 400 |
| robots/noindex | `X-Robots-Tag: noindex, nofollow` and `<meta name="robots" content="noindex, nofollow">` still on `/menu` |
| Global navigation | Unchanged code. Zero menu works; no overlap with the menu bar (section 11) |
| Journey test | 32/32 in Chromium (768×1024) and WebKit (820×1180, 1024×1366) |
| Final checks | 9/9 |
| Network | No request reached WhatsApp in any test |
| Test server | Port 3399 stopped. Ports 3000 and 3360 were not used |

**Brief section 51 (cart), steps 1–19:** all covered by the journey and final tests:
- standard and customised products;
- priced add-on, note, increase, decrease, remove, edit;
- refresh and persistence;
- two variants at their own prices, subtotals, total;
- clear, new order;
- message, URL encoding, WhatsApp blocked.

**Brief section 52 (languages):** covered by `langs.mjs` and the journey:
- count, selector;
- translated categories, subcategories, products, options and cart;
- fallback, persistence, search;
- cart kept across languages, RTL;
- long names, AED, message.

## 25. Modified files

**Changed (11):**
- `src/app/(site)/menu/page.tsx`: the heading and introduction move into the menu component, so they can be translated.
- `src/app/api/products/search/route.ts`: the `lang` parameter.
- `src/components/menu/MenuBrowser.tsx`: sticky bar, sections, scroll-spy, history, ordering, languages.
- `src/components/menu/MenuCard.tsx`: compact card, nutrition, stepper, faster overlay, translations.
- `src/data/categories.ts`, `src/data/products.ts`: generated.
- `src/data/menu.ts`: options from the data; `findProduct`.
- `src/data/product-photos.ts`: two new photos.
- `src/lib/catalogue.ts`: `subcategoryId`; search with a language.
- `src/lib/menu-search.ts`: searches the translated text too.
- `src/styles/site.css`: the menu blocks only.

**New:**

| Area | Files |
|---|---|
| Components | `src/components/menu/`: `CartDrawer.tsx`, `ItemDialog.tsx`, `LanguageDialog.tsx`, `Stepper.tsx`, `useDialog.ts`, `useEdges.ts` |
| Data | `src/data/nutrition-records.ts`, `src/data/ordering.ts` |
| Languages | `src/lib/i18n/`: `menu-locales.ts`, `menu-language.ts`, `menu-search-text.ts`; `src/locales/*.json` (12 files) |
| Ordering | `src/lib/order/`: `cart.ts`, `store.ts`, `message.ts` |
| Images | `public/images/menu/`: `sandwich-tuna-melt.webp` and `-440.webp`, `hot-piccolo-glass.webp` and `-440.webp` |
| Scripts | `scripts/migrate-pressd-menu.mjs`, `scripts/migrate-pressd-locales.mjs`. **Note:** `scripts/` is in `.gitignore`, so these will not be committed unless that is changed |
| Documents | `docs/cafe360-complete-menu-implementation.md` (this report); `docs/audit/menu-cafe360/` results, screenshots and test scripts |

**Unchanged:**
- **PRESS'D:** no tracked file changed. Two untracked audit documents in `pressd-nextjs/docs/` predate this implementation; this work only read PRESS'D files.
- **CAFE360:** every other file, including all homepage, layout, navigation, loader, font and logo code.

**Screenshots** (`docs/audit/menu-cafe360/screenshots/implementation/`):

| # | Screenshot | # | Screenshot |
|---|---|---|---|
| 01 | iPad portrait | 09 | Details overlay |
| 02 | iPad landscape | 10 | Customisation |
| 03 | Samsung-class tablet (800×1280) | 11 | Active quantity steppers |
| 04 | Desktop | 12 | Cart |
| 05 | Mobile | 13 | Language selector |
| 06 | Sticky search and categories | 14 | Arabic RTL |
| 07 | Subcategory navigation | 15 | WhatsApp order preview |
| 08 | Nutrition on cards | | |

## 26. Open questions and client confirmations

| # | Item | Current state |
|---|---|---|
| 1 | **PRESS'D production data** (MongoDB overrides) was not read, as instructed | The code default at `c1218c3` was used. If production renamed, re-priced or hid anything, the owner should export it read-only, and the script can be re-run |
| 2 | Macchiato (24) instead of Matcha (26) | Done, based on the photo and PRESS'D. Needs the client's confirmation |
| 3 | Spanish Latte 26; sandwiches 39 | PRESS'D prices adopted. The workbook sheet still says 38 |
| 4 | Press'd Frappe | Still hidden, pending a CAFE360 name. Its PRESS'D photo was not used |
| 5 | Nutrition | 29 confirmed values shown. Waiting on the client: 62 estimate sets, Brownies' macros, 5 blanks, Watermelon (180 vs 30 kcal), Ruby. **Once confirmed:** update `nutrition-records.ts` and set the status to `verified`. **Also check:** Power Protein = Energy Booster (355/30/57), Orange (47 kcal, 35 g carbohydrates) |
| 6 | Options per product | PRESS'D's rule kept: teas, frappes, V60 and Cold Drip are offered beans, milk and syrup. Confirm product by product |
| 7 | **40 new interface strings** in 11 languages | Written for this project, not by native speakers. Native review recommended, Arabic first |
| 8 | Language selector order | Reordered for the UAE (English, Arabic, Hindi, Malayalam…). PRESS'D's order was different |
| 9 | Returning visitors in another language | The page is built in English and switches right after it loads. There may be a brief English flash on first paint |
| 10 | WhatsApp | Confirm that +971 55 683 8426 takes orders. Confirm that English-only messages suit the staff |
| 11 | Quantity cap | 99 per line. PRESS'D had no limit |
| 12 | Photos | Cortado and Flat White share one photo. The filenames for Cafe Latte, Spanish Latte and Walnana don't match their products |
| 13 | Homepage text | Now "Avocado Toast…" (the corrected spelling, read from the menu data). Check it visually before launch |
| 14 | Keyboard length | 3 tab stops per card. If that is too many, "View Details" could become the photo's own button. Not changed now, to keep the approved card behaviour |
| 15 | Short landscape screens | When landing on a category with a short first section (e.g. Breakfast, 3 products), 3 cards are fully visible. Deeper in the menu, 2 full rows show |
| 16 | Allergens | None exist in any source; none are shown |
| 17 | Committing | `scripts/` is ignored by git. Nothing has been committed, pushed or deployed |
