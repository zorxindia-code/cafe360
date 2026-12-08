# CAFE360 Menu: Product Data Differences (PRESS'D vs CAFE360)

| | |
|---|---|
| Date | 2026-12-08 |
| Phase | 2: comparison and planning. **No product data was changed** in either project. |
| CAFE360 | `~/Documents/CAFE360`, commit `cc4c48e`, `src/data/products.ts` (97 products, 96 shown) |
| PRESS'D | `~/Documents/pressd-nextjs`, commit `c1218c3`, `data/menu.ts` code default (98 products). The live MongoDB overrides were **not** read (see section 9). |
| Original static site | `~/Documents/pressD/script.js` (the menu before the Next.js rebuild) |
| Client files | `pressd-nextjs/docs/client/PRESSD_Missing_Nutritional_Information.xlsx` and `PRESSD_Nutritional_Information_Updated (1).xlsx` |
| Evidence | `docs/audit/menu-cafe360/product-diff.json` (every difference, by product ID), `client-nutrition-workbooks.json` (both workbooks, every sheet and row), scripts in `docs/audit/menu-cafe360/scripts/` (`load.mjs`, `diff.mjs`, `xl.py`) |
| Companion documents | `docs/cafe360-menu-feature-comparison.md`, `docs/cafe360-menu-development-roadmap.md` |

**Evidence labels:**
- **Verified**: read directly from the data files or git history by the scripts listed above.
- **Inferred**: a reasonable reading that was not confirmed with the client.
- **Unverified**: could not be checked.

---

## 1. Summary

**Matching** is by stable product ID. Both projects use the same IDs: CAFE360's were taken from PRESS'D's ID scheme. Every product was compared field by field.

**Counts (Verified):**
- 99 distinct IDs across both catalogues: 97 shared, 2 only in PRESS'D, 1 only in CAFE360.
- 14 products are identical in every field.
- 85 differ in at least one field. Most of these differences are nutrition only.

**Where CAFE360's data came from (Verified from git history):**
- CAFE360's catalogue is a copy of the **original static site** (`pressD/script.js`), not of the current PRESS'D Next.js data. It was produced by CAFE360's one-off import, `scripts/migrate-pressd.mjs`, which reads `script.js`. CAFE360's 25 nutrition entries are the static site's own older values.
- PRESS'D changed its data on **2026-11-09**, in commits `f59d963`, `373ebd2` and `76bae32`:
  - **Matcha** was renamed **Macchiato**, at AED 24;
  - **Tuna Melt** was added;
  - **Spanish Latte** went from 24 to **26**;
  - **every sandwich** went from 38 to **39**;
  - the client nutrition values were added.
- CAFE360 has none of these changes.

**Main differences:**

| # | Difference | PRESS'D (code) | CAFE360 | Basis |
|---|---|---|---|---|
| 1 | **Macchiato vs Matcha** (same ID slot, same photo `hot-matcha-new.webp`, same "V" tag, same position) | `macchiato`, "Macchiato", AED **24**, "A shot of espresso marked with a spoonful of milk foam" | `matcha`, "Matcha", AED **26**, "Smooth matcha served warm with a creamy finish" | Verified. **The photo shows an espresso drink with milk foam and a coffee bean, not matcha** (viewed directly), so CAFE360's "Matcha" card currently shows a coffee photo |
| 2 | **Tuna Melt** | Present, AED 39, nutrition 838 kcal / 48 g / 64 g (on the client's printed menu) | **Missing**, and there is no photo in CAFE360 (`sandwich-tuna-melt.webp` exists only in PRESS'D) | Verified |
| 3 | **Spanish Latte** price | AED **26** | AED **24** | Verified. The audit records 26 as client-approved |
| 4 | **All 8 shared sandwiches** price | AED **39** | AED **38** | Verified. The workbook's "Nutrition Data Available" sheet still lists **38** (it was written before the change); PRESS'D code and the audit say **39** |
| 5 | **Nutrition coverage** | 93 products with calories (74 with fat and fibre) | 25 products (calories, protein and carbohydrates only; no fat or fibre fields) | Verified |
| 6 | **Nutrition values that disagree** | 9 products **match the client's printed-menu figures exactly** | 9 products hold **different, older values** (e.g. Chickado 1,261 vs 1,971 kcal; Orange 168 vs 47 kcal) | Verified. See section 4 |
| 7 | **63 of PRESS'D's nutrition entries are estimates** | Published on the PRESS'D site as plain facts | Not present | Verified. The workbook says: "blue italic values are ESTIMATES, not lab results. Confirm or overwrite each before publishing." **Do not migrate them as facts** |
| 8 | Spelling fixes on display names (8) | Avocado, Caesar, Tabbouleh, Espresso, Iced Latte, Ruby | Avacado, Ceasar, Tabbouloleh, Expresso, Ice Latte, Rubby | Verified. Only the display names differ; the IDs keep the old spellings in both projects |
| 9 | Avocado Toast with Green Olives | Description "…with green olives…"; ingredients without labneh (9) | Description "…with a poached egg…"; ingredients include labneh (10) | Verified. PRESS'D corrected it (inferred) |
| 10 | Energy Booster ingredients | 5: Acai puree, Banana, Blueberries, Cherry, Peanut butter | 1: "Cherry fruit" | Verified |
| 11 | Piccolo photo | `hot-piccolo-glass.webp` (its own photo) | `hot-piccolo.webp`, **shared by Cortado, Flat White and Piccolo** | Verified |
| 12 | Press'd Frappe | Shown, with its own photo `frappe-pressd.webp` | Hidden on CAFE360 (pending a CAFE360 name); data points at `frappe-classic.webp` | Verified (`src/data/menu.ts` `hidden`) |

There are **no differences** in category, subcategory, size, dietary tag, customisation rule or order within each category for the 96 shared products (Verified).

---

## 2. Category and subcategory hierarchy

Both projects use the same 8 categories and 18 subcategories, in the same order. The client workbook gives every product the same category and subcategory as PRESS'D: 0 mismatches across 98 products (Verified).

| # | Category ID (slug) | PRESS'D label | CAFE360 label | Subcategory | PRESS'D products | CAFE360 shown |
|---|---|---|---|---|---|---|
| 01 | `fresh-start` | Fresh Start | Fresh Start | Breakfast | 3 | 3 |
| | | | | Bowls | 7 | 7 |
| | | | | Salads | 6 | 6 |
| | | | | Pancakes | 5 | 5 |
| | | | | Cakes & Pastries | 4 | 4 |
| 02 | `hot-beverages` | Hot Beverages | Hot Beverages | Coffee | 12 | 12 (Matcha in Macchiato's slot) |
| | | | | Teas | 2 | 2 |
| 03 | `ice-beverages` | **Iced** Beverages | **Ice** Beverages | Iced Coffee | 7 | 7 |
| | | | | Frappe | 4 | **3** (Press'd Frappe hidden) |
| 04 | `protein-shakes-bars` | Protein Shakes/Bars | Protein Shakes/Bars | Protein Shakes | 7 | 7 |
| | | | | Protein Bars | 4 | 4 |
| 05 | `smoothies` | Smoothies | Smoothies | Smoothies | 7 | 7 |
| 06 | `fresh-juices` | Fresh Juices | Fresh Juices | Cold Press | 4 | 4 |
| | | | | Mocktails | 4 | 4 |
| 07 | `refreshing-drinks` | Refreshing Drinks | Refreshing Drinks | Iced Teas | 3 | 3 |
| | | | | Mojitos | 5 | 5 |
| | | | | Refreshing Drinks | 5 | 5 |
| 08 | `sandwiches` | Sandwiches | Sandwiches | Sandwiches | 9 | **8** (no Tuna Melt) |
| | | | | **Total** | **98** | **96** |

**How grouping works today:**

| | PRESS'D | CAFE360 |
|---|---|---|
| Category | Re-grouped at build time from 15 source categories by name rules and regexes (`/Tea/`, `/Mojito/`, `/Iced? Tea/`, a fixed list for waters and energy drinks) | Stored per product as `categorySlug`. No name rules |
| Subcategory | Tuple index 6, assigned by the same rules | Stored per product as a **display-name string** (`subcategory: "Iced Coffee"`). `categories.ts` lists the names, but nothing links the two except the exact spelling |
| Order | Array order after re-grouping. Iced Coffee is partly hand-ordered | Array order in `products.ts` (identical to PRESS'D) |

**Naming issues for the client (Inferred, not errors in the data):**
- **"Ice Beverages" vs "Iced Beverages".** PRESS'D shows "Iced Beverages", CAFE360 shows "Ice Beverages", and both use the slug `ice-beverages`. The slug is part of shared CAFE360 links (`/menu?category=ice-beverages`), so keep it as the ID and change only the label.
- **The "Refreshing Drinks" subcategory has the same name as its category.** It holds Evian, Perrier ×2, Vitamin Well and C4, i.e. waters and energy drinks. A distinct name (the client's choice) would make the subcategory bar clearer.
- **"Fresh Start" mixes five food types.** These are Breakfast, Bowls, Salads, Pancakes, and Cakes & Pastries. With a subcategory bar this is workable. Splitting it into separate categories is a client decision, not a data fix.
- **"Teas" contains Tea Selections and Ginger Tisane Tea.** Both projects offer coffee **bean** options for them, because the rule is "everything in Hot and Iced Beverages gets beans, milk and syrup" (see section 6).

**Proposed data-driven structure (for Phase 3A; not implemented):**

```ts
// src/data/categories.ts — the IDs never change; labels and order can
type Subcategory = { id: string /* "ice-beverages/iced-coffee" */; name: string; order: number };
type Category = { id: string /* "ice-beverages" = today's slug */; name: string; tagline: string; order: number; colour: PaletteName; subcategories: Subcategory[] };

// src/data/products.ts — each product points at IDs, never at display names
type Product = {
  id: string;                 // frozen for life (cart, translations and URLs depend on it)
  name: string;               // display name; spelling fixes change only this
  categoryId: string; subcategoryId: string; order: number;
  price: number;              // whole AED
  description: string;
  ingredients: string[] | null;          // null = not supplied; never a copy of the description
  nutrition: Nutrition | null;
  size?: string;
  dietary: ("V" | "VG")[];               // only after the client confirms what V and VG mean
  customization: "drink" | "milk-only" | "none";   // stored per product, not derived from the category
  available: boolean;                    // "sold out today"; does not remove the product
  hidden: boolean;                       // "hide, never delete"
  image: { src: string; alt: string } | null;
  searchAliases?: string[];              // e.g. "expresso" still finds Espresso
};
type Nutrition = {
  calories?: number; protein?: number; carbohydrates?: number; fat?: number; fibre?: number;   // numbers, units fixed by field
  source: "client-printed-menu" | "client-confirmed" | "estimate-unconfirmed";
  confirmedOn?: string;                  // ISO date of the client's confirmation
};
```

**Rules that follow from this structure:**
- **Customer-facing nutrition:** only `client-printed-menu` and `client-confirmed` values are shown. `estimate-unconfirmed` values are never displayed.
- **IDs:** a build-time check fails if a product's category or subcategory ID doesn't exist, or if an ID is duplicated.
- **Orphan check:** the build also fails if a product referenced by `featured.ts` or `hero-products.ts` is missing or hidden.

---

## 3. Product-by-product comparison

All 99 IDs are listed below. The rows follow PRESS'D order; the one CAFE360-only product is last.

**Columns:**
- **Nutrition P / C:** calories / protein / carbohydrates / fat / fibre as each project stores them (C has no fat or fibre).
- **Client workbook:** where the client's file stands for that product:
  - "On record" means the printed menu or website value listed as available;
  - "Estimate High/Medium/Low" means an unconfirmed estimate, with its stated confidence;
  - "Not filled" means the workbook row is blank.
- **Tag P / C:** the dietary tag in each project's data. Neither project shows it to customers.
- **Other differences:** fields that differ apart from nutrition.
- **"ingredients":** in most rows this is PRESS'D's one-item fallback, where the description is copied in as the only "ingredient". CAFE360 has no ingredients for these products. That is not a real ingredient list, so don't migrate the fallback.

| Category › Subcategory | ID | PRESS'D name | CAFE360 name | AED P | AED C | Nutrition P | Nutrition C | Client workbook | Tag P / C | Other differences |
|---|---|---|---|---|---|---|---|---|---|---|
| fresh start › Breakfast | `avacado-toast-with-poached-eggs` | Avocado Toast with Poached Eggs | Avacado Toast with Poached Eggs | 41 | 41 | 505/23/45/26/9 | — | Estimate Medium | — / — | name |
| fresh start › Breakfast | `avacado-toast-with-salmon` | Avocado Toast with Salmon | Avacado Toast with Salmon | 49 | 49 | 480/22/44/24/9 | — | Estimate Medium | — / — | name |
| fresh start › Breakfast | `avacado-toast-with-green-olives` | Avocado Toast with Green Olives | Avacado Toast with Green Olives | 41 | 41 | 420/11/44/22/10 | — | Estimate Medium | — / — | name, description, ingredients |
| fresh start › Bowls | `acai-bowl` | Acai Bowl | Acai Bowl | 46 | 46 | 995/14/117/—/— | — | On record (printed menu) | VG / VG | — |
| fresh start › Bowls | `blue-crash-bowl` | Blue Crash Bowl | Blue Crash Bowl | 44 | 44 | 541/12/92/—/— | — | On record (printed menu) | VG / VG | — |
| fresh start › Bowls | `mystic-matcha-bowl` | Mystic Matcha Bowl | Mystic Matcha Bowl | 44 | 44 | 560/20/75/20/8 | — | Estimate Low | VG / VG | — |
| fresh start › Bowls | `green-dream-bowl` | Green Dream Bowl | Green Dream Bowl | 44 | 44 | 500/24/60/18/9 | — | Estimate Medium | VG / VG | — |
| fresh start › Bowls | `detox-me-later-glow-bowl` | Detox Me Later Glow Bowl | Detox Me Later Glow Bowl | 44 | 44 | 385/8/70/8/9 | — | Estimate Low | VG / VG | — |
| fresh start › Bowls | `tropical-glow-bowl` | Tropical Glow Bowl | Tropical Glow Bowl | 44 | 44 | 550/22/62/24/10 | — | Estimate Medium | VG / VG | — |
| fresh start › Bowls | `watermelon-feta` | Watermelon Feta | Watermelon Feta | 25 | 25 | 310/12/30/16/3 | — | Estimate Low | V / V | — |
| fresh start › Salads | `blood-sugar-level` | Blood Sugar Level | Blood Sugar Level | 25 | 25 | 390/14/38/20/11 | — | Estimate Low | VG / VG | — |
| fresh start › Salads | `chicken-ceasar` | Chicken Caesar | Chicken Ceasar | 29 | 29 | 525/42/22/30/5 | — | Estimate Medium | — / — | name |
| fresh start › Salads | `colon-cleaning` | Colon Cleaning | Colon Cleaning | 25 | 25 | 240/10/32/8/10 | — | Estimate Low | VG / VG | — |
| fresh start › Salads | `flat-stomach` | Flat Stomach | Flat Stomach | 25 | 25 | 190/4/30/6/7 | — | Estimate Low | VG / VG | — |
| fresh start › Salads | `tabbouloleh-salad` | Tabbouleh Salad | Tabbouloleh Salad | 25 | 25 | 275/7/42/9/5 | — | Estimate Medium | VG / VG | name |
| fresh start › Salads | `triple-berries-salad` | Triple Berries Salad | Triple Berries Salad | 29 | 29 | 295/10/32/14/6 | — | Estimate Medium | V / V | — |
| fresh start › Pancakes | `nutella-pancake` | Nutella Pancake | Nutella Pancake | 32 | 32 | 655/11/85/30/4 | — | Estimate Medium | V / V | — |
| fresh start › Pancakes | `berries-pancake` | Berries Pancake | Berries Pancake | 32 | 32 | 495/11/72/18/5 | — | Estimate Medium | V / V | — |
| fresh start › Pancakes | `classic-pancake` | Classic Pancake | Classic Pancake | 27 | 27 | 455/10/68/16/3 | — | Estimate Medium | V / V | — |
| fresh start › Pancakes | `french-toast` | French Toast | French Toast | 46 | 46 | 465/16/55/20/3 | — | Estimate Medium | V / V | — |
| fresh start › Pancakes | `pistachio-pancake` | Pistachio Pancake | Pistachio Pancake | 32 | 32 | 620/14/78/28/4 | — | Estimate Medium | V / V | — |
| fresh start › Cakes & Pastries | `banana-bread` | Banana Bread | Banana Bread | 16 | 16 | 290/4/42/12/2 | — | Estimate Medium | — / — | ingredients |
| fresh start › Cakes & Pastries | `blueberry-muffin` | Blueberry Muffin | Blueberry Muffin | 16 | 16 | 370/5/52/16/2 | — | Estimate Medium | — / — | ingredients |
| fresh start › Cakes & Pastries | `brownies` | Brownies | Brownies | 16 | 16 | 355/4/42/19/2 | — | Estimate Medium | — / — | ingredients |
| fresh start › Cakes & Pastries | `chocolate-muffin` | Chocolate Muffin | Chocolate Muffin | 16 | 16 | 425/6/55/20/3 | — | Estimate Medium | — / — | ingredients |
| hot beverages › Coffee | `americano` | Americano | Americano | 19 | 19 | 5/0/1/0/0 | — | Estimate High | — / — | ingredients |
| hot beverages › Coffee | `cappuccino` | Cappuccino | Cappuccino | 24 | 24 | 115/6/9/6/0 | — | Estimate Medium | — / — | ingredients |
| hot beverages › Coffee | `cafe-latte` | Cafe Latte | Cafe Latte | 24 | 24 | 170/9/13/9/0 | — | Estimate Medium | — / — | ingredients |
| hot beverages › Coffee | `spanish-latte` | Spanish Latte | Spanish Latte | 26 | 24 | 245/9/30/10/0 | — | Estimate Medium | — / — | price, ingredients |
| hot beverages › Coffee | `expresso` | Espresso | Expresso | 17 | 17 | 3/0.1/0.5/0.2/0 | — | Estimate High | — / — | name, ingredients |
| hot beverages › Coffee | `hot-matcha-latte` | Hot Matcha Latte | Hot Matcha Latte | 26 | 26 | 185/8/20/8/1 | — | Estimate Low | V / V | — |
| hot beverages › Coffee | `macchiato` | Macchiato | — | 24 | — | 15/1/1/1/0 | — | Estimate Medium | V / — | presence |
| hot beverages › Coffee | `mochaccino` | Mochaccino | Mochaccino | 26 | 26 | 245/9/28/11/1 | — | Estimate Medium | — / — | — |
| hot beverages › Coffee | `cortado` | Cortado | Cortado | 24 | 24 | 60/3/4/3.5/0 | — | Estimate Medium | — / — | ingredients |
| hot beverages › Coffee | `flat-white` | Flat White | Flat White | 24 | 24 | 130/7/10/7/0 | — | Estimate Medium | — / — | ingredients |
| hot beverages › Coffee | `piccolo` | Piccolo | Piccolo | 24 | 24 | 40/2/3/2/0 | — | Estimate Medium | — / — | ingredients, image |
| hot beverages › Coffee | `v60` | V60 | V60 | 29 | 29 | 5/0/1/0/0 | — | Estimate High | — / — | — |
| hot beverages › Teas | `tea-selections` | Tea Selections | Tea Selections | 20 | 20 | 2/0/0/0/0 | — | Estimate High | V / V | — |
| hot beverages › Teas | `ginger-tisane-tea` | Ginger Tisane Tea | Ginger Tisane Tea | 20 | 20 | 35/0/9/0/0 | — | Estimate Medium | VG / VG | — |
| ice beverages › Iced Coffee | `iced-americano` | Iced Americano | Iced Americano | 19 | 19 | 5/0/1/0/0 | — | Estimate High | — / — | — |
| ice beverages › Iced Coffee | `raspberry-cano` | Raspberry-Cano | Raspberry-Cano | 24 | 24 | 70/0/18/0/0 | — | Estimate Low | — / — | — |
| ice beverages › Iced Coffee | `ice-latte` | Iced Latte | Ice Latte | 24 | 24 | 150/8/12/8/0 | — | Estimate Medium | — / — | name |
| ice beverages › Iced Coffee | `iced-matcha-latte` | Iced Matcha Latte | Iced Matcha Latte | 26 | 26 | 190/8/22/8/1 | — | Estimate Low | V / V | — |
| ice beverages › Iced Coffee | `iced-spanish-latte` | Iced Spanish Latte | Iced Spanish Latte | 26 | 26 | 245/9/32/9/0 | — | Estimate Medium | — / — | — |
| ice beverages › Iced Coffee | `cold-drip-coffee` | Cold Drip Coffee | Cold Drip Coffee | 29 | 29 | 5/0/1/0/0 | — | Estimate High | — / — | — |
| ice beverages › Iced Coffee | `iced-v60` | Iced V60 | Iced V60 | 29 | 29 | 5/0/1/0/0 | — | Estimate High | — / — | — |
| ice beverages › Frappe | `caramel-frappe` | Caramel Frappe | Caramel Frappe | 29 | 29 | 405/8/62/14/0 | — | Estimate Medium | — / — | — |
| ice beverages › Frappe | `matcha-frappe` | Matcha Frappe | Matcha Frappe | 29 | 29 | 375/9/55/13/1 | — | Estimate Low | V / V | — |
| ice beverages › Frappe | `mocha-frappe` | Mocha Frappe | Mocha Frappe | 29 | 29 | 395/9/58/14/1 | — | Estimate Medium | — / — | — |
| ice beverages › Frappe | `press-d-frappe` | Press’d Frappe | Press’d Frappe | 29 | 29 | 330/7/48/12/0 | — | Estimate Medium | — / — | image, availability |
| protein shakes bars › Protein Shakes | `cookies-cream` | Cookies & Cream | Cookies & Cream | 38 | 38 | 461/35/74/—/— | 461/35/74 | On record (printed menu) | — / — | — |
| protein shakes bars › Protein Shakes | `dates-me` | Dates Me | Dates Me | 38 | 38 | 463/34/85/—/— | 463/34/85 | On record (printed menu) | — / — | — |
| protein shakes bars › Protein Shakes | `pb-j` | PB & J | PB & J | 38 | 38 | 455/35/64/—/— | 455/35/64 | On record (printed menu) | — / — | — |
| protein shakes bars › Protein Shakes | `rumble-in-the-jungle` | Rumble in the Jungle | Rumble in the Jungle | 38 | 38 | 378/31/46/—/— | 378/31/46 | On record (printed menu) | — / — | — |
| protein shakes bars › Protein Shakes | `power-protein` | Power Protein | Power Protein | 38 | 38 | 355/30/57/—/— | — | On record (printed menu) | — / — | — |
| protein shakes bars › Protein Shakes | `ice-and-shake` | Ice and Shake | Ice and Shake | 26 | 26 | —/—/—/—/— | — | Not filled | — / — | ingredients |
| protein shakes bars › Protein Shakes | `build-your-own` | Build Your Own | Build Your Own | 38 | 38 | —/—/—/—/— | — | Not filled | — / — | — |
| protein shakes bars › Protein Bars | `fignuts` | Fignuts | Fignuts | 16 | 16 | 205/5/28/8/4 | — | Estimate Medium | VG / VG | — |
| protein shakes bars › Protein Bars | `walnana` | Walnana | Walnana | 16 | 16 | 200/4/24/10/3 | — | Estimate Low | VG / VG | — |
| protein shakes bars › Protein Bars | `nutri-tropix` | Nutri Tropix | Nutri Tropix | 16 | 16 | 210/4/30/8/4 | — | Estimate Low | VG / VG | — |
| protein shakes bars › Protein Bars | `nutty-date-delight-ball` | Nutty Date Delight Ball | Nutty Date Delight Ball | 16 | 16 | 120/3/14/6/2 | — | Estimate Low | VG / VG | — |
| smoothies › Smoothies | `energy-booster` | Energy Booster | Energy Booster | 32 | 32 | 355/30/57/—/— | — | On record (printed menu) | VG / VG | ingredients |
| smoothies › Smoothies | `green-machine` | Green Machine | Green Machine | 32 | 32 | 455/35/64/—/— | 455/35/64 | On record (printed menu) | VG / VG | — |
| smoothies › Smoothies | `mango-mania` | Mango Mania | Mango Mania | 32 | 32 | 378/31/46/—/— | 378/31/46 | On record (printed menu) | VG / VG | — |
| smoothies › Smoothies | `pina-colada` | Pina Colada | Pina Colada | 32 | 32 | 378/31/46/—/— | 378/31/46 | On record (printed menu) | VG / VG | — |
| smoothies › Smoothies | `rubby-antioxidant-blend` | Ruby Antioxidant Blend | Rubby Antioxidant Blend | 32 | 32 | 137/2/35/—/— | 137/2/35 | On record (earlier menu) | VG / VG | name |
| smoothies › Smoothies | `strawberry-fusion` | Strawberry Fusion | Strawberry Fusion | 32 | 32 | 461/35/74/—/— | 461/35/74 | On record (printed menu) | VG / VG | — |
| smoothies › Smoothies | `smoothies-build-your-own` | Build Your Own | Build Your Own | 32 | 32 | —/—/—/—/— | — | Not filled | — / — | — |
| fresh juices › Cold Press | `carrot` | Carrot | Carrot | 20 | 20 | 144/3/34/—/— | 103/2/23 | On record (printed menu) | VG / VG | — |
| fresh juices › Cold Press | `green-apple` | Green Apple | Green Apple | 20 | 20 | 156/1/41/—/— | 175/2/52 | On record (printed menu) | VG / VG | — |
| fresh juices › Cold Press | `orange` | Orange | Orange | 20 | 20 | 47/3/35/—/— | 168/2/26 | On record (printed menu) | VG / VG | — |
| fresh juices › Cold Press | `watermelon` | Watermelon | Watermelon | 20 | 20 | 180/4/46/—/— | 180/4/46 | On record (CONFLICT) | VG / VG | — |
| fresh juices › Mocktails | `fresh-mint-lemonade` | Fresh Mint Lemonade | Fresh Mint Lemonade | 24 | 24 | 200/0.5/74/—/— | 156/1/39 | On record (printed menu) | VG / VG | — |
| fresh juices › Mocktails | `immunity-booster` | Immunity Booster | Immunity Booster | 24 | 24 | 258/3/65/—/— | 258/3/65 | On record (printed menu) | VG / VG | — |
| fresh juices › Mocktails | `incredible-hulk` | Incredible Hulk | Incredible Hulk | 24 | 24 | 214/5/56/—/— | 214/5/56 | On record (printed menu) | VG / VG | — |
| fresh juices › Mocktails | `the-shield` | The Shield | The Shield | 24 | 24 | 230/1/58/—/— | 230/1/58 | On record (printed menu) | VG / VG | — |
| refreshing drinks › Iced Teas | `ginger-iced-tea` | Ginger Iced Tea | Ginger Iced Tea | 20 | 20 | 70/0/18/0/0 | — | Estimate Low | VG / VG | — |
| refreshing drinks › Iced Teas | `passion-fruit-iced-tea` | Passion Fruit Iced Tea | Passion Fruit Iced Tea | 20 | 20 | 95/0/24/0/1 | — | Estimate Low | VG / VG | — |
| refreshing drinks › Iced Teas | `peach-iced-tea` | Peach Iced Tea | Peach Iced Tea | 20 | 20 | 95/0/24/0/0 | — | Estimate Low | VG / VG | — |
| refreshing drinks › Mojitos | `blue-lagoon-mojito` | Blue Lagoon Mojito | Blue Lagoon Mojito | 25 | 25 | 140/0/35/0/0 | — | Estimate Low | VG / VG | — |
| refreshing drinks › Mojitos | `blueberry-mojito` | Blueberry Mojito | Blueberry Mojito | 25 | 25 | 145/0/36/0/1 | — | Estimate Low | VG / VG | — |
| refreshing drinks › Mojitos | `strawberry-mojito` | Strawberry Mojito | Strawberry Mojito | 25 | 25 | 135/0/34/0/1 | — | Estimate Low | VG / VG | ingredients |
| refreshing drinks › Mojitos | `classic-mojito` | Classic Mojito | Classic Mojito | 25 | 25 | 120/0/30/0/0 | — | Estimate Low | VG / VG | — |
| refreshing drinks › Mojitos | `passion-fruit-mojito` | Passion Fruit Mojito | Passion Fruit Mojito | 25 | 25 | 145/0/36/0/1 | — | Estimate Low | VG / VG | — |
| refreshing drinks › Refreshing Drinks | `evian-water` | Evian Water | Evian Water | 12 | 12 | 0/0/0/0/0 | — | Estimate High | VG / VG | ingredients |
| refreshing drinks › Refreshing Drinks | `vitamin-well-upgrade` | Vitamin Well Upgrade | Vitamin Well Upgrade | 20 | 20 | —/—/—/—/— | — | Not filled | VG / VG | ingredients |
| refreshing drinks › Refreshing Drinks | `c4-energy-drink` | C4 Energy Drink | C4 Energy Drink | 20 | 20 | —/—/—/—/— | — | Not filled | VG / VG | ingredients |
| refreshing drinks › Refreshing Drinks | `perrier-sparkling-water` | Perrier Sparkling Water | Perrier Sparkling Water | 12 | 12 | 0/0/0/0/0 | — | Estimate High | VG / VG | ingredients |
| refreshing drinks › Refreshing Drinks | `perrier-sparkling-water-with-lemon` | Perrier Sparkling Water with Lemon | Perrier Sparkling Water with Lemon | 12 | 12 | 0/0/0/0/0 | — | Estimate High | VG / VG | ingredients |
| sandwiches › Sandwiches | `beef-pastrami` | Beef Pastrami | Beef Pastrami | 39 | 38 | 888/56/64/—/— | 759/56.5/64 | On record (printed menu) | — / — | price |
| sandwiches › Sandwiches | `chickado` | Chickado | Chickado | 39 | 38 | 1,971/53/143/—/— | 1,261/60/44.4 | On record (printed menu) | — / — | price |
| sandwiches › Sandwiches | `halloumi-avocado` | Halloumi Avocado | Halloumi Avocado | 39 | 38 | 809/35/51/—/— | 804/35/51 | On record (printed menu) | V / V | price |
| sandwiches › Sandwiches | `halloumi-pesto` | Halloumi Pesto | Halloumi Pesto | 39 | 38 | 1,756/43/121/—/— | 985/43/89 | On record (printed menu) | V / V | price |
| sandwiches › Sandwiches | `labneh` | Labneh | Labneh | 39 | 38 | 595/11/57/—/— | 595/11/57 | On record (printed menu) | V / V | price |
| sandwiches › Sandwiches | `melted-cheese` | Melted Cheese | Melted Cheese | 39 | 38 | 844/49/50/—/— | 844/49/30 | On record (printed menu) | V / V | price |
| sandwiches › Sandwiches | `smoked-salmon` | Smoked Salmon | Smoked Salmon | 39 | 38 | 467/20/9/—/— | 467/20/9 | On record (printed menu) | — / — | price |
| sandwiches › Sandwiches | `smoked-turkey` | Smoked Turkey | Smoked Turkey | 39 | 38 | 888/55/60/—/— | 888/55/60 | On record (printed menu) | — / — | price |
| sandwiches › Sandwiches | `tuna-melt` | Tuna Melt | — | 39 | — | 838/48/64/—/— | — | On record (printed menu) | — / — | presence |
| hot beverages › Coffee | `matcha` | — | Matcha | — | 26 | — | — | No row | — / V | presence |

---

## 4. Nutrition: sources, conflicts and what may be shown

### 4.1 What the client workbook actually says (Verified)

`PRESSD_Nutritional_Information_Updated (1).xlsx` has two sheets.

**"Nutrition Data Available" (31 products):** values the client had already published. The sources it gives:
- "Client printed menu (PDF)": 15 products.
- "Website data, confirmed by client printed menu (PDF)": 14.
- "Website data (from an earlier printed menu); not on the current printed menu": 1 (Ruby Antioxidant Blend).
- "Website data. The client's printed menu shows Kcal 30 only, which conflicts — please confirm": 1 (**Watermelon**).

The sheet has calories, protein and carbohydrates only. For Brownies it has calories only.

**"Client to Complete" (68 rows):** the banner says, verbatim: "UPDATE: blue italic values are **ESTIMATES, not lab results**. Confirm or overwrite each before publishing."

| Remark | Rows |
|---|---|
| ESTIMATE (High confidence) | 10 |
| ESTIMATE (Medium confidence) | 32 (includes Brownies' protein, carbohydrates, fat and fibre; its calories are on record) |
| ESTIMATE (Low confidence) | 21 |
| NOT FILLED | 5: Ice & Shake, Build Your Own (shake), Build Your Own (smoothie), Vitamin Well Upgrade, C4 Energy Drink |

The original `PRESSD_Missing_Nutritional_Information.xlsx` has the same two sheets with **every** "Client to Complete" cell empty. The estimates were therefore added later, by whoever prepared the "Updated" file. There is **no evidence that the client confirmed them** (Unverified). The file name only shows that it was saved again.

### 4.2 What each project shows

| | PRESS'D (code) | CAFE360 |
|---|---|---|
| Products with nutrition | **93** = 31 on record + **62 estimates** (exactly the workbook's estimate values, fat and fibre included) | **25**, all from the "available" list |
| Presented to customers as | Plain facts, with no estimate label | Plain facts |
| Fat and fibre | 63 products, all from estimates | No fields |

So PRESS'D's "93 products with nutrition" is mainly **unconfirmed estimates**. Under this project's rule ("do not generate missing nutritional values; use verified client-provided information only"), CAFE360 must not import the 62 estimated sets or Brownies' estimated macros until the client confirms each one.

### 4.3 CAFE360 values that disagree with the client's printed menu (Verified)

PRESS'D matches the workbook exactly for all 31 products on record. CAFE360 matches it for 16 of its 25 products and differs for 9. It is missing 5 entirely.

| ID | Client workbook (kcal / protein / carbs) | PRESS'D | CAFE360 |
|---|---|---|---|
| `carrot` | 144 / 3 / 34 | same | 103 / 2 / 23 |
| `green-apple` | 156 / 1 / 41 | same | 175 / 2 / 52 |
| `orange` | 47 / 3 / 35 | same | 168 / 2 / 26 |
| `fresh-mint-lemonade` | 200 / 0.5 / 74 | same | 156 / 1 / 39 |
| `beef-pastrami` | 888 / 56 / 64 | same | 759 / 56.5 / 64 |
| `chickado` | 1,971 / 53 / 143 | same | 1,261 / 60 / 44.4 |
| `halloumi-avocado` | 809 / 35 / 51 | same | 804 / 35 / 51 |
| `halloumi-pesto` | 1,756 / 43 / 121 | same | 985 / 43 / 89 |
| `melted-cheese` | 844 / 49 / 50 | same | 844 / 49 / 30 |
| `acai-bowl` | 995 / 14 / 117 | same | — (missing) |
| `blue-crash-bowl` | 541 / 12 / 92 | same | — |
| `power-protein` | 355 / 30 / 57 | same | — |
| `energy-booster` | 355 / 30 / 57 | same | — |
| `tuna-melt` | 838 / 48 / 64 | same | — (product missing) |

**Points to raise with the client:**
- **Power Protein and Energy Booster have identical figures** (355 / 30 / 57), one a protein shake and the other a fruit smoothie. This may be a copying error in the source (Inferred).
- **Orange juice at 47 kcal** with 35 g of carbohydrates is internally inconsistent: 35 g of carbohydrate alone is about 140 kcal (Inferred).
- **Watermelon** is flagged as conflicting in the workbook itself: 180 kcal on the website vs 30 kcal on the printed menu.
- **Chickado (1,971 kcal) and Halloumi Pesto (1,756 kcal)** are unusually high for one sandwich. They match the printed menu, but are worth a second look (Inferred).
- **Unit formatting:** CAFE360 mixes formats such as "2g" and "56.5g". The proposed model stores plain numbers per field (section 2).

### 4.4 Proposal (not implemented)

1. Show only the **31 on-record values**: the 30 full sets plus Brownies' calories.
   - Use the client workbook's numbers, which PRESS'D already matches.
   - This adds 6 products to CAFE360's list (Acai Bowl, Blue Crash Bowl, Power Protein, Energy Booster, Tuna Melt, Brownies), corrects 9, and resolves Watermelon first.
2. Keep the 62 estimate sets in the data with `source: "estimate-unconfirmed"`, **never rendered**, ready for the client to confirm in bulk.
3. Ask the client to confirm or replace the estimates and to fill the 5 blank rows. Every value then becomes `client-confirmed` with a date.

---

## 5. Ingredients and descriptions

| Finding | Count | Basis |
|---|---|---|
| PRESS'D products whose "ingredients" are only a copy of the description (one-item fallback) | 20 of the 21 ingredient differences | Verified. CAFE360 correctly has no ingredients for these (e.g. coffees, pastries, waters) |
| Real ingredient change: Avocado Toast with Green Olives (labneh removed, description corrected) | 1 | Verified. PRESS'D's version is later (Inferred) |
| Real ingredient change: Energy Booster (5 ingredients vs "Cherry fruit") | 1 | Verified. PRESS'D's version is later (Inferred) |
| Nutella Pancake: the audit noted a 1-item "What's inside" list in PRESS'D | — | Matches both datasets |

**Recommendation:**
- Take the two real ingredient corrections from PRESS'D.
- Never treat a description as an ingredient list: the proposed model uses `ingredients: null` for "not supplied".
- No allergen information exists in either project or in the client files. **None may be shown** until the client supplies it.

---

## 6. Customisation and add-on prices

These are identical in both projects (Verified: CAFE360 `drinkOptions` and `optionsFor`; PRESS'D `lib/customization.ts` and `menuHelpers.ts`).

| Group | Options (AED extra) | Applies to |
|---|---|---|
| Beans | Brazil 0, Honduras 2, El Salvador 3, Hamasho 4, Decaf (Colombia) 4 | Every product in Hot Beverages and Ice Beverages |
| Milk | Fresh Milk 0, Oat Milk 5, Almond Milk 5, Coconut Milk 5 | Hot Beverages, Ice Beverages, and the Protein Shakes subcategory (milk only) |
| Syrup | None 0, Caramel 5, Hazelnut 5, Vanilla 5, Pistachio 5 | Hot Beverages and Ice Beverages |

**Counts:**
- PRESS'D: 25 products with the full set (all 14 Hot and 11 Iced) + 7 milk-only = 32, as in the audit.
- CAFE360 shows 24 with the full set, because Press'd Frappe is hidden.

**Problems the rule creates (Inferred; for the client):**
- **Teas:** Tea Selections and Ginger Tisane Tea are offered coffee beans.
- **Frappes:** all the frappes (Caramel, Matcha, Mocha, Press'd) are offered beans.
- **Whole-bean coffees:** V60, Cold Drip and Iced V60 are offered syrup and milk.
- **Protein Bars:** they correctly get nothing.

PRESS'D's admin can override the mode per product, but the code default is the category rule.

**Proposal:** store `customization` per product (section 2) and ask the client to confirm the list product by product. The add-on prices stay exactly as they are.

---

## 7. Images

| Finding | Basis |
|---|---|
| `hot-matcha-new.webp` shows an espresso drink with milk foam and a coffee bean. In PRESS'D it belongs to **Macchiato** (correct); in CAFE360 to **Matcha** (incorrect label) | Verified by viewing the image |
| Cortado, Flat White and Piccolo share `hot-piccolo.webp` in CAFE360. PRESS'D gives Piccolo its own `hot-piccolo-glass.webp`; Cortado and Flat White share an image in PRESS'D too | Verified |
| Cafe Latte uses `hot-cappuccino-macchiato.webp`, Spanish Latte `hot-cappuccino-cortado.webp`, Walnana `protein-bar-klalnana.webp` (in both projects). The filenames don't match the products, but the photos were not judged | Verified filenames; content not judged |
| Tuna Melt and the glass Piccolo photos exist only in PRESS'D. Migrating them needs the same cut-out treatment and `-440` small variant as the other CAFE360 menu photos | Verified |
| `frappe-pressd.webp` (PRESS'D) is named after the old brand. **Check it for PRESS'D branding before any use** | Inferred from the filename |
| CAFE360 menu images: 190 files, 6.8 MB (full size + 440 px variant) with `srcset` | Measured |

---

## 8. Ordering, availability and IDs

- **Order** within each category is identical in both projects for every shared product (Verified). Macchiato and Matcha occupy the same position.
- **Availability:**
  - Neither project has a "sold out" state.
  - PRESS'D has admin "hidden".
  - CAFE360 hides `press-d-frappe` in code (`src/data/menu.ts`).
- **IDs that other CAFE360 code depends on (Verified):**
  - homepage moods (`featured.ts`): `flat-white`, `avacado-toast-with-salmon`, `nutella-pancake`, `chickado`;
  - hero carousel (`hero-products.ts`): `avacado-toast-with-poached-eggs`, `nutella-pancake`, `pistachio-pancake`, `avacado-toast-with-salmon`, `french-toast`, `berries-pancake`.
  - These pages print the product **name** from the menu, so the spelling fixes (e.g. "Avocado") will also change the homepage text. That is expected, but should be checked visually.
- **Matcha vs Macchiato ID:** if the client confirms Macchiato, use PRESS'D's ID `macchiato`, which is the key its 12 translation files use. Drop or alias `matcha`; nothing outside `products.ts` references it.

---

## 9. Proposed authoritative source and approvals needed

**Recommendation.** Treat the **client** as the authority, not either codebase. In practice:

1. **Starting point:** PRESS'D `data/menu.ts` at `c1218c3`. It is the newest client-driven catalogue (Macchiato, Tuna Melt, 26/39 prices, corrected spellings, workbook-exact nutrition).
2. **Before using it, read the PRESS'D production overrides** (MongoDB `@content:menu`, published from SEO Studio). They can rename, re-price, hide, add and reorder products, and they were **not** inspected in either audit.
   - Do this as a **read-only export, by the owner**, with no credentials copied into CAFE360.
   - If production differs from the code, production is newer.
3. **Exclude** the 62 estimated nutrition sets and Brownies' estimated macros (section 4) until they are confirmed.
4. **Have the client sign off** on a one-page product list (name, price, category, subcategory, customisation, tags). CAFE360 data is then written from that list in Phase 3A.

**Conflicts that need a client decision:**

| # | Question | Options |
|---|---|---|
| D1 | **Macchiato or Matcha?** The photo shows a macchiato-style drink | Macchiato AED 24 (PRESS'D) / Matcha AED 26 with a new matcha photo / both |
| D2 | Spanish Latte price | 26 (PRESS'D, audit "confirmed") / 24 (CAFE360, original site) |
| D3 | Sandwich price | 39 (PRESS'D, audit "confirmed") / 38 (original site and workbook sheet) |
| D4 | Add Tuna Melt? | Yes, at AED 39 with the PRESS'D photo / no |
| D5 | Press'd Frappe | A CAFE360 name (e.g. a house frappe) / keep hidden / remove. Its photo `frappe-pressd.webp` may carry old branding |
| D6 | Nutrition | Confirm or replace the 62 estimate sets and Brownies' macros; fill the 5 blanks; resolve Watermelon (180 vs 30 kcal); check Power Protein = Energy Booster, Orange (47 kcal / 35 g carbs), Chickado and Halloumi Pesto |
| D7 | What V and VG mean (vegetarian / vegan?), and whether the 58 tags are current | No definition exists in either codebase or the client files; PRESS'D's admin only allows `"" / V / VG` |
| D8 | Customisation per product (teas, frappes, V60 and Cold Drip, protein shakes) | Section 6 |
| D9 | "Iced Beverages" label; a name for the "Refreshing Drinks" subcategory | Section 2 |
| D10 | Photos: Piccolo's own photo; Cafe Latte, Spanish Latte and Walnana filename mismatches; Cortado and Flat White sharing one photo | Section 7 |
| D11 | Display spellings (Avocado, Caesar, Tabbouleh, Espresso, Iced Latte, Ruby) | Adopt PRESS'D's corrections (IDs unchanged) |
| D12 | Allergen information | None exists. Show none until supplied |

## 10. Limitations

- **PRESS'D production data:** not read. Every PRESS'D value here is the code default at `c1218c3`.
- **Workbook estimates:** that they were not confirmed by the client is inferred from the workbook's own wording. Whether a confirmation happened outside the files is unknown.
- **Photos:** only `hot-matcha-new.webp` was viewed for this document; the other image questions are filename-based.
- **Client printed menu (PDF):** referenced by the workbook but not found in either project, so the workbook is the closest available record of it.
