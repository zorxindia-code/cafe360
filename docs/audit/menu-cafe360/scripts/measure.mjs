// CAFE360 menu viewport audit (Phase 2). Read-only measurements against a local production build.
// Mirrors pressd-nextjs/docs/audit/menu/scripts/measure.mjs so the numbers compare like for like.
// Usage: node measure.mjs <out.json> <screenshotDir> [chromium|webkit|both]
// Needs `next build && next start -p 3399` in the CAFE360 folder, and playwright@1.64.1 installed
// outside the project.
//
// Definitions (same as the PRESS'D audit):
//   topCover    bottom edge of every wide fixed/stuck element in the top half (the brand bar when expanded)
//   full card   a .card whose whole box lies between topCover and the bottom of the viewport, and which
//               no visible fixed element (e.g. the folded zero button) overlaps
//   partial     any other .card that is at least partly on screen
import { chromium, webkit } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE || "http://localhost:3399";
const OUT = process.argv[2];
const SHOTS = process.argv[3];
fs.mkdirSync(SHOTS, { recursive: true });

const VIEWPORTS = [
  ["mobile", 360, 800], ["mobile", 390, 844], ["mobile", 430, 932],
  ["tablet-portrait", 768, 1024], ["tablet-portrait", 810, 1080], ["tablet-portrait", 820, 1180], ["tablet-portrait", 834, 1194], ["tablet-portrait", 1024, 1366],
  ["tablet-landscape", 1024, 768], ["tablet-landscape", 1080, 810], ["tablet-landscape", 1180, 820], ["tablet-landscape", 1194, 834], ["tablet-landscape", 1366, 1024],
  ["android", 600, 960], ["android", 800, 1280], ["android", 960, 600], ["android", 1280, 800],
  ["desktop", 1280, 800], ["desktop", 1440, 900], ["desktop", 1920, 1080],
];
const TARGET = "hot-beverages"; // 14 products, the PRESS'D audit's target section (Hot Beverages › Coffee)

function measure() {
  const vw = innerWidth, vh = innerHeight;
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height), b: Math.round(b.bottom) }; };
  const shown = (el) => { const s = getComputedStyle(el); const b = el.getBoundingClientRect(); return s.display !== "none" && s.visibility !== "hidden" && +s.opacity > 0.05 && b.width > 0 && b.height > 0 && b.bottom > 0 && b.top < vh && b.right > 1 && b.left < vw - 1; };
  const bar = document.querySelector(".brand");
  const nav = bar?.dataset.nav || "";
  // The bar's footprint: the whole bar when expanded; only the zero button when folded
  const zero = document.querySelector(".brand-menu");
  const wide = nav === "expanded" || nav === "menu-open" ? [r(bar)] : [];
  const obstacles = nav === "collapsed" || nav === "footer" ? [r(zero)] : [];
  for (const el of document.querySelectorAll("body *")) {
    if (el.closest(".brand") || el.closest(".loader")) continue;
    const s = getComputedStyle(el);
    if (s.position !== "fixed" && s.position !== "sticky") continue;
    if (!shown(el)) continue;
    const b = el.getBoundingClientRect();
    if (s.position === "sticky") { const top = parseFloat(s.top); if (isNaN(top) || Math.abs(b.top - top) > 2) continue; }
    if (b.width > vw * 0.4) wide.push(r(el)); else obstacles.push(r(el));
  }
  const topCover = Math.max(0, ...wide.filter((o) => o.y < vh / 2).map((o) => o.b));
  const bottomCover = Math.min(vh, ...wide.filter((o) => o.y > vh / 2).map((o) => o.y));
  const hits = (b, o) => o && b.left < o.x + o.w && b.right > o.x && b.top < o.y + o.h && b.bottom > o.y;
  const cards = [...document.querySelectorAll(".cards > .card:not([hidden])")];
  let full = 0, partial = 0, fullIgnoringZero = 0;
  for (const c of cards) {
    const b = c.getBoundingClientRect();
    if (b.bottom <= topCover || b.top >= bottomCover || b.right <= 0 || b.left >= vw) continue;
    const inside = b.top >= topCover - 1 && b.bottom <= bottomCover + 1;
    if (inside) fullIgnoringZero++;
    if (inside && !obstacles.some((o) => hits(b, o))) full++; else partial++;
  }
  const c0 = cards[0];
  const grid = document.querySelector(".cards");
  const gs = grid && getComputedStyle(grid);
  const lefts = [...new Set(cards.slice(0, 8).map((c) => Math.round(c.getBoundingClientRect().left)))];
  const tt = {};
  for (const [k, s] of Object.entries({ chip: ".chips button", search: ".search input", searchClear: ".search-clear", details: ".card .card-more", photo: ".mc-photo", menuButton: ".brand-menu", logo: ".brand-logo", showMore: ".menu-foot .btn" })) {
    const els = [...document.querySelectorAll(s)].filter((e) => getComputedStyle(e).display !== "none" && e.getBoundingClientRect().width > 0 && !e.closest("[hidden]"));
    if (!els.length) { tt[k] = null; continue; }
    const rs = els.map((e) => e.getBoundingClientRect());
    tt[k] = { n: els.length, minW: Math.round(Math.min(...rs.map((b) => b.width))), minH: Math.round(Math.min(...rs.map((b) => b.height))) };
  }
  const chips = document.querySelector(".chips");
  const chipRows = chips ? new Set([...chips.children].map((c) => Math.round(c.getBoundingClientRect().top))).size : 0;
  const tools = document.querySelector(".menu-tools");
  const name = c0?.querySelector(".card-name");
  return {
    vw, vh, nav, scrollY: Math.round(scrollY), docH: document.documentElement.scrollHeight,
    hOverflow: document.documentElement.scrollWidth > vw + 1,
    columns: lefts.length, gridCols: gs?.gridTemplateColumns, gap: gs ? gs.columnGap + "/" + gs.rowGap : null,
    card: r(c0), img: r(c0?.querySelector(".card-img")),
    nameFont: name ? getComputedStyle(name).fontSize : null,
    bar: r(bar), zero: r(zero), h1: r(document.querySelector(".page h1")), lead: r(document.querySelector(".page .lead")),
    tools: r(tools), search: r(document.querySelector(".search")), chips: r(chips), chipRows,
    chipStrip: chips ? { scrollW: chips.scrollWidth, clientW: chips.clientWidth, overflow: chips.scrollWidth > chips.clientWidth + 3 } : null,
    contentLeft: grid ? Math.round(grid.getBoundingClientRect().left) : null, contentRight: grid ? Math.round(vw - grid.getBoundingClientRect().right) : null,
    firstCardTopDoc: c0 ? Math.round(c0.getBoundingClientRect().top + scrollY) : null,
    chipsBottomDoc: chips ? Math.round(chips.getBoundingClientRect().bottom + scrollY) : null,
    topCover, bottomCover: Math.round(bottomCover), usableH: Math.round(bottomCover - topCover),
    fullCards: full, fullIgnoringZero, partialCards: partial, shownCards: cards.length, touch: tt,
  };
}

async function settle(page) {
  // The plate loader runs on a first visit; wait until it has gone
  await page.waitForFunction(() => !document.querySelector(".loader") || getComputedStyle(document.querySelector(".loader")).display === "none" || getComputedStyle(document.querySelector(".loader")).visibility === "hidden" || window.__c360?.s === "done", null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(900);
}

async function run(browserType, name, shotStates) {
  const browser = await browserType.launch(name === "chromium" && process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const results = [];
  for (const [group, w, h] of VIEWPORTS) {
    const touch = group !== "desktop";
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch && name === "chromium" });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
    const tag = `${name}-${w}x${h}`;
    const entry = { browser: name, group, w, h, errors };

    // 1. The plain menu ("All", 24 shown before Show more)
    await page.goto(BASE + "/menu", { waitUntil: "networkidle" });
    await settle(page);
    entry.landingAll = await page.evaluate(measure);
    if (shotStates.includes(1)) await page.screenshot({ path: `${SHOTS}/${tag}-1-landing.jpg`, type: "jpeg", quality: 55 });
    // Whole catalogue length: press Show more until everything is shown
    for (let k = 0; k < 6; k++) { const more = page.locator(".menu-foot .btn"); if (!(await more.count())) break; await more.click(); await page.waitForTimeout(250); }
    entry.allExpanded = await page.evaluate(() => ({ docH: document.documentElement.scrollHeight, shown: document.querySelectorAll(".cards > .card:not([hidden])").length }));

    // 2. One category, as a shared link opens it
    await page.goto(BASE + "/menu?category=" + TARGET, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    entry.landingCat = await page.evaluate(measure);
    if (shotStates.includes(4)) await page.screenshot({ path: `${SHOTS}/${tag}-4-category-landing.jpg`, type: "jpeg", quality: 55 });

    // 3. Browsing down (the bar folds into its zero): first row just below the top
    let y1 = entry.landingCat.firstCardTopDoc - 8;
    let m;
    for (let k = 0; k < 3; k++) {
      await page.evaluate((y) => scrollTo({ top: Math.max(0, y - 300), behavior: "instant" }), y1);
      await page.waitForTimeout(150);
      await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y1);
      await page.waitForTimeout(1300);
      m = await page.evaluate(measure);
      const dy = m.card.y - m.topCover - 8;
      if (Math.abs(dy) <= 2 || m.scrollY >= m.docH - h - 2) break;
      y1 += dy;
    }
    entry.browsingDown = m;
    if (shotStates.includes(2)) await page.screenshot({ path: `${SHOTS}/${tag}-2-scrolling-down.jpg`, type: "jpeg", quality: 55 });

    // 4. A small scroll up brings the bar back; align the first row under it
    await page.evaluate(() => scrollBy({ top: -40, behavior: "instant" }));
    await page.waitForTimeout(1000);
    m = await page.evaluate(measure);
    if (m.card.y < m.topCover + 8) { await page.evaluate((dy) => scrollBy({ top: dy, behavior: "instant" }), m.card.y - m.topCover - 8); await page.waitForTimeout(700); }
    entry.barVisible = await page.evaluate(measure);
    if (shotStates.includes(3)) await page.screenshot({ path: `${SHOTS}/${tag}-3-bar-visible.jpg`, type: "jpeg", quality: 55 });

    results.push(entry);
    const b = entry.browsingDown, v = entry.barVisible;
    console.log(tag.padEnd(22), "cols", b.columns, "card", `${b.card.w}x${b.card.h}`, "| landing all", entry.landingAll.fullCards, "cat", entry.landingCat.fullCards,
      "| down", `${b.fullCards}(+${b.partialCards}) nav=${b.nav}`, "| bar", `${v.fullCards}(+${v.partialCards}) nav=${v.nav} cover=${v.topCover}`, errors.length ? "ERRORS " + errors.join(" | ").slice(0, 200) : "");
    await ctx.close();
  }
  await browser.close();
  return results;
}

const which = process.argv[4] || "both";
const all = [];
if (which !== "webkit") all.push(...(await run(chromium, "chromium", [1, 2, 3, 4])));
if (which !== "chromium") all.push(...(await run(webkit, "webkit", [3])));
fs.writeFileSync(OUT, JSON.stringify(all, null, 1));
