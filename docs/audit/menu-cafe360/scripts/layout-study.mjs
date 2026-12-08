// CAFE360 menu: NON-PRODUCTION layout study (Phase 2). Nothing in the project changes: the proposed
// sticky menu bar, compact card and grid are injected into the test browser only, on top of the
// current production build, to check whether the proposal meets "at least 3 complete products".
// Usage: node layout-study.mjs <out.json> <screenshotDir>
import { chromium, webkit } from "playwright";
import fs from "node:fs";
// The dietary tag each product carries in src/data/products.ts (its meaning is not yet confirmed by the client)
const BADGES = Object.fromEntries((await import("../../../../src/data/products.ts")).products.filter((p) => p.badge).map((p) => [p.id, p.badge]));
const BASE = process.env.BASE || "http://localhost:3399";
const [OUT, SHOTS] = process.argv.slice(2);
fs.mkdirSync(SHOTS, { recursive: true });

// Viewports: the PRESS'D audit's set, plus ASSUMED in-browser heights for real tablets
// (browser toolbars and status bars subtract height; these figures are estimates, not measured on devices)
const VIEWPORTS = [
  ["phone", 390, 844], ["phone", 360, 800],
  ["ipad-portrait", 768, 1024], ["ipad-portrait-safari-est", 768, 954], ["ipad-portrait", 810, 1080], ["ipad-portrait-safari-est", 810, 1010], ["ipad-portrait", 820, 1180], ["ipad-portrait", 834, 1194], ["ipad-portrait", 1024, 1366],
  ["ipad-landscape", 1024, 768], ["ipad-landscape-safari-est", 1024, 698], ["ipad-landscape", 1180, 820],
  ["android", 600, 960], ["android", 800, 1280], ["android-browser-est", 800, 1150], ["android", 960, 600], ["android-browser-est", 960, 530], ["android", 1280, 800], ["android-browser-est", 1280, 690],
  ["desktop", 1440, 900], ["desktop", 1920, 1080],
];

const STUDY_CSS = `
/* ---- STUDY ONLY: proposed menu layout ---- */
.page.wrap { padding-top: calc(var(--bar) + clamp(14px, 2vw, 32px)); }
.page.wrap > h1 { font-size: clamp(34px, 6vw, 96px); margin-bottom: .12em; }
.page.wrap > .lead { font-size: clamp(15px, 1.4vw, 20px); max-width: none; }
.sn { position: sticky; top: var(--sn-top, 0px); z-index: 50; background: #fff; margin: 14px calc(var(--wrap) * -1) 14px; padding: 6px var(--sn-pr, var(--wrap)) 6px var(--wrap); border-bottom: 2px solid #000; display: grid; gap: 6px; transition: top .3s cubic-bezier(.65,0,.35,1), padding-right .3s; }
.sn > * { min-width: 0; }
.sn .menu-tools { display: flex; align-items: center; gap: 8px; margin: 0; }
.sn .search { flex: 0 0 auto; width: clamp(44px, 26vw, 260px); }
.sn .search label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.sn .search-box { max-width: none; }
.sn .search input { height: 44px; font-size: 16px; padding: 0 12px 0 40px; }
.sn .search-icon { left: 12px; }
.sn .chips, .sn-subs { flex: 1; min-width: 0; flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; margin: 0; padding: 0; }
.sn .chips button { min-height: 44px; padding: 0 12px; font-size: 14px; }
.sn .count { display: none; }
.sn-subs { display: flex; gap: 4px; }
.sn-subs a { min-height: 44px; display: inline-flex; align-items: center; padding: 0 12px; font-weight: 700; font-size: 14px; white-space: nowrap; color: #000; text-decoration: none; border-bottom: 3px solid transparent; }
.sn-subs a[aria-current] { border-bottom-color: #000; }
.cards { --min: 210px; --gap: 12px; gap: 18px var(--gap); grid-template-columns: repeat(auto-fill, minmax(max(var(--min), (100% - 3 * var(--gap)) / 4), 1fr)); }
@media (max-width: 599px) { .cards { --min: 150px; } .card-img { aspect-ratio: 1; } }
@media (orientation: landscape) and (max-height: 720px) { .card-img { aspect-ratio: 16 / 10; } }
.card > .card-row:not(.card-meta) .card-price { display: none; }
.card-name { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-height: 2.3em; font-size: clamp(14px, 1.25vw, 19px); }
.card-img { margin-bottom: 8px; }
.card-meta { display: none; }
.sa { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 4px; }
.sa .card-price { font-weight: 700; }
.sa-badge { font-size: 11px; font-weight: 700; border: 1.5px solid #000; padding: 1px 4px; margin-left: 6px; }
.sa-add { min-width: 44px; height: 44px; padding: 0 12px; background: #000; color: #fff; font-weight: 700; font-size: 14px; border: 0; }
@container (max-width: 250px) { .card-row { flex-direction: row; } }
`;

function inject([css, badges]) {
  const s = document.createElement("style"); s.textContent = css; document.head.append(s);
  const tools = document.querySelector(".menu-tools");
  const sn = document.createElement("div"); sn.className = "sn";
  tools.before(sn); sn.append(tools);
  const subs = document.createElement("nav"); subs.className = "sn-subs"; subs.setAttribute("aria-label", "Subcategories");
  subs.innerHTML = '<a href="#" aria-current="true">01 Coffee</a><a href="#">02 Teas</a>';
  sn.append(subs);
  for (const c of document.querySelectorAll(".cards > .card")) {
    const price = c.querySelector(".card-price")?.textContent ?? "";
    const row = document.createElement("div"); row.className = "sa";
    row.innerHTML = `<span><span class="card-price">${price}</span>${badges[c.dataset.id] ? `<span class="sa-badge">${badges[c.dataset.id]}</span>` : ""}</span><button type="button" class="sa-add">Add</button>`;
    c.append(row);
  }
  // The bar follows the brand bar: under it when the bar is open, at the very top when it folds
  // into its zero (and then leaves room on the right for the zero button)
  const bar = document.querySelector(".brand"), zero = document.querySelector(".brand-menu");
  const follow = () => {
    const open = bar.dataset.nav === "expanded" || bar.dataset.nav === "menu-open";
    sn.style.setProperty("--sn-top", open ? bar.offsetHeight + "px" : "0px");
    const z = zero.getBoundingClientRect();
    sn.style.setProperty("--sn-pr", open ? "" : `calc(${Math.round(innerWidth - z.left)}px + 8px)`);
  };
  new MutationObserver(follow).observe(bar, { attributes: true, attributeFilter: ["data-nav"] });
  follow();
}

function count() {
  const vh = innerHeight, vw = innerWidth;
  const bar = document.querySelector(".brand"), sn = document.querySelector(".sn"), zero = document.querySelector(".brand-menu");
  const open = bar.dataset.nav === "expanded";
  const snb = sn.getBoundingClientRect();
  const stuck = Math.abs(snb.top - parseFloat(getComputedStyle(sn).top)) < 2;
  const topCover = Math.max(open ? bar.getBoundingClientRect().bottom : 0, stuck ? snb.bottom : 0);
  const z = zero.getBoundingClientRect();
  let full = 0, partial = 0;
  for (const c of document.querySelectorAll(".cards > .card:not([hidden])")) {
    const b = c.getBoundingClientRect();
    if (b.bottom <= topCover || b.top >= vh) continue;
    const zeroHit = !open && b.left < z.right && b.right > z.left && b.top < z.bottom && b.bottom > z.top;
    if (b.top >= topCover - 1 && b.bottom <= vh + 1 && !zeroHit) full++; else partial++;
  }
  const c0 = document.querySelector(".cards > .card");
  const add = document.querySelector(".sa-add").getBoundingClientRect();
  const chip = document.querySelector(".sn .chips button").getBoundingClientRect();
  return { nav: bar.dataset.nav, stuck, barH: open ? Math.round(bar.getBoundingClientRect().height) : 0, menuBarH: Math.round(snb.height), topCover: Math.round(topCover), usable: Math.round(vh - topCover),
    cols: new Set([...document.querySelectorAll(".cards > .card")].slice(0, 6).map((c) => Math.round(c.getBoundingClientRect().left))).size,
    card: `${Math.round(c0.getBoundingClientRect().width)}x${Math.round(c0.getBoundingClientRect().height)}`, img: Math.round(c0.querySelector(".card-img").getBoundingClientRect().height),
    full, partial, add: `${Math.round(add.width)}x${Math.round(add.height)}`, chip: Math.round(chip.height), hOverflow: document.documentElement.scrollWidth > vw + 1, firstCardTop: Math.round(c0.getBoundingClientRect().top) };
}

const out = [];
for (const [bname, bt] of [["chromium", chromium], ["webkit", webkit]]) {
  const browser = await bt.launch(bname === "chromium" && process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const [group, w, h] of VIEWPORTS) {
    const touch = group !== "desktop";
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch && bname === "chromium" });
    const page = await ctx.newPage();
    await page.goto(BASE + "/menu", { waitUntil: "networkidle" });
    await page.waitForFunction(() => !document.querySelector(".loader") || window.__c360?.s === "done", null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(1200);
    // Show the whole catalogue, so there is always enough page to scroll in
    for (let k = 0; k < 6; k++) { const more = page.locator(".menu-foot .btn"); if (!(await more.count())) break; await more.click(); await page.waitForTimeout(200); }
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await page.waitForTimeout(500);
    await page.evaluate(inject, [STUDY_CSS, BADGES]);
    await page.waitForTimeout(400);
    const tag = `${bname}-${w}x${h}`;
    const r = { browser: bname, group, w, h };
    r.landing = await page.evaluate(count);
    if (bname === "chromium") await page.screenshot({ path: `${SHOTS}/study-${tag}-1-landing.jpg`, type: "jpeg", quality: 55 });
    // Browsing down: the brand bar folds; the menu bar is stuck at the top. First row just under it.
    const align = async () => {
      for (let k = 0; k < 4; k++) {
        const dy = await page.evaluate(() => { const sn = document.querySelector(".sn").getBoundingClientRect(); const c = document.querySelectorAll(".cards > .card")[30].getBoundingClientRect(); return c.top - sn.bottom - 6; });
        if (Math.abs(dy) < 2) break;
        await page.evaluate((dy) => scrollBy({ top: dy, behavior: "instant" }), dy);
        await page.waitForTimeout(600);
      }
    };
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    const y = await page.evaluate(() => document.querySelectorAll(".cards > .card")[30].getBoundingClientRect().top + scrollY - 200);
    await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await page.waitForTimeout(900);
    await align();
    r.folded = await page.evaluate(count);
    if (bname === "chromium") await page.screenshot({ path: `${SHOTS}/study-${tag}-2-bar-folded.jpg`, type: "jpeg", quality: 55 });
    // A small scroll up: the brand bar opens and the menu bar moves down under it
    await page.evaluate(() => scrollBy({ top: -40, behavior: "instant" })); await page.waitForTimeout(900);
    await align();
    r.open = await page.evaluate(count);
    if (bname === "chromium") await page.screenshot({ path: `${SHOTS}/study-${tag}-3-bar-open.jpg`, type: "jpeg", quality: 55 });
    out.push(r);
    console.log(tag.padEnd(22), group.padEnd(26), "cols", r.folded.cols, "card", r.folded.card, "| landing", r.landing.full, `(first card y ${r.landing.firstCardTop})`, "| folded", `${r.folded.full}(+${r.folded.partial}) cover ${r.folded.topCover} nav=${r.folded.nav}`, "| bar open", `${r.open.full}(+${r.open.partial}) cover ${r.open.topCover} nav=${r.open.nav}`, "| add", r.folded.add, r.folded.hOverflow ? "OVERFLOW" : "");
    await ctx.close();
  }
  await browser.close();
}
fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
