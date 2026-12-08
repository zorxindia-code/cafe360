import { chromium, webkit } from "playwright";
import fs from "node:fs";
const engine = process.argv[2] ?? "chromium";
const SH = "/private/tmp/claude-501/s/646833679141/scratchpad/p3/m";
const ipad = [[744,1133],[768,1024],[810,1080],[820,1180],[834,1194],[1024,1366],[1032,1376]];
const vps = [
  ...ipad.map(([w,h]) => ["iPad", w, h]), ...ipad.map(([w,h]) => ["iPad landscape", h, w]),
  ...[[600,960],[800,1280],[960,600],[1280,800],[1024,768]].map(([w,h]) => ["Android", w, h]),
  ...[320,360,390,430].map((w) => ["phone", w, 800]), ...[1280,1440,1920].map((w) => ["desktop", w, 900]),
];
const b = await (engine === "webkit" ? webkit.launch() : chromium.launch({ executablePath: process.env.CHROMIUM_PATH }));
const out = [];
for (const [kind, w, h] of vps) {
  const touch = kind !== "desktop" && engine === "webkit";
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch });
  const pg = await ctx.newPage();
  const errs = [];
  pg.on("pageerror", (e) => errs.push(e.message));
  pg.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
  await pg.goto("http://localhost:3399/menu?category=hot-beverages", { waitUntil: "networkidle" });
  await pg.waitForTimeout(1800);
  // Expanded state at the products' start, then scroll down a little (bar folds)
  const top = await pg.evaluate(measure);
  await pg.mouse.wheel(0, 500); await pg.waitForTimeout(1400);
  const down = await pg.evaluate(measure);
  if ([768, 1024, 1366, 390, 1440].includes(w) || (w === 960 && h === 600)) await pg.screenshot({ path: `${SH}-${engine}-${w}x${h}.png` });
  out.push({ kind, w, h, top, down, errs });
  console.log(`${kind.padEnd(15)} ${String(w).padStart(4)}x${h} cols ${down.cols} bar ${top.barH}/${down.barH}px top ${top.barTop}→${down.barTop} nav ${down.nav} full cards ${down.full} overflow ${down.overflow} zeroClash ${down.clash} chipsH ${down.cats} ${errs.length ? "ERR " + errs.join("|") : ""}`);
  await ctx.close();
}
function measure() {
  const bar = document.querySelector(".menu-bar").getBoundingClientRect();
  const zero = document.querySelector(".brand-menu, .brand-zero")?.getBoundingClientRect();
  const tools = document.querySelector(".mb-tools").getBoundingClientRect();
  const cards = [...document.querySelectorAll(".mc")].map((c) => c.getBoundingClientRect());
  const full = cards.filter((r) => r.top >= bar.bottom - 1 && r.bottom <= innerHeight + 1).length;
  const nav = document.querySelector(".brand")?.dataset.nav;
  const clash = nav === "collapsed" && zero ? !(tools.right <= zero.left || tools.top >= zero.bottom) : false;
  return { barH: Math.round(bar.height), barTop: Math.round(bar.top), nav, full, cols: getComputedStyle(document.querySelector(".cards")).gridTemplateColumns.split(" ").length,
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth, clash, cats: Math.round(document.querySelector(".mb-cats").getBoundingClientRect().height) };
}
fs.writeFileSync(`/private/tmp/claude-501/s/646833679141/scratchpad/p3/matrix-${engine}.json`, JSON.stringify(out, null, 1));
await b.close();
