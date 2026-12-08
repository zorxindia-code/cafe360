# CAFE360 menu audit evidence (Phase 2, 2026-12-08)

Supporting material for `docs/cafe360-menu-feature-comparison.md`, `docs/cafe360-menu-product-data-diff.md`
and `docs/cafe360-menu-development-roadmap.md`.

## Results

| What | Files |
|---|---|
| The current menu at 20 viewports | `viewport-results.json` (Chromium + WebKit) |
| Non-production layout study | `layout-study-results.json` |
| Loading and axe checks | `perf-a11y-results.json` |
| Every product difference, by ID | `product-diff.json` |
| Both client workbooks, every sheet | `client-nutrition-workbooks.json` |

## Screenshots

**Current menu** (`screenshots/current/`):
- Chromium: `chromium-<W>x<H>-{1-landing, 2-scrolling-down, 3-bar-visible, 4-category-landing}.jpg`
- WebKit: `webkit-<W>x<H>-3-bar-visible.jpg`
- At 1280×800 the Android and desktop runs share a filename; both give identical results.

**Layout study** (`screenshots/study/`): `study-chromium-<W>x<H>-{1-landing, 2-bar-folded, 3-bar-open}.jpg`. These are a prototype injected into the test browser, **not the production page**. The subcategory row is a static mock, and the V/VG marks are today's data tags, whose meaning is unconfirmed.

## Scripts

All in `scripts/`. None of them changes the project.

| Script | What it does |
|---|---|
| `measure.mjs` | Measures the current menu at the PRESS'D audit's 20 viewports, with the same definitions |
| `layout-study.mjs` | Injects the proposed bar, grid and card and counts complete products |
| `perf-a11y.mjs` | Runs the loading measurements, axe-core and the tab-stop count |
| `load.mjs`, `diff.mjs`, `xl.py` | Export both catalogues and the client workbooks to JSON, then diff them |

## To reproduce

1. Build and serve the site from the CAFE360 folder: `npx next build && npx next start -p 3399`.
2. Install the tools in a scratch folder **outside the project**: `playwright@1.64.1` and `axe-core@4.13.0`. Python's `openpyxl` is needed for `xl.py`.
3. Optional: if Playwright's own browser revision isn't installed, point `CHROMIUM_PATH` at a cached Chromium headless shell.
4. Run the scripts with Node 22:
   - for `layout-study.mjs` and `load.mjs`, add `--experimental-strip-types` (they import the TypeScript data);
   - `load.mjs`, `diff.mjs` and `xl.py` read the read-only PRESS'D folders by absolute path.
5. Stop the server afterwards.

All runs are emulation (headless Chromium and WebKit 27.2), not real devices.
