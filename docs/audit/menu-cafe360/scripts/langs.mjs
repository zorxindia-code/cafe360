import { chromium } from "playwright";
import fs from "node:fs";
const axe = fs.readFileSync(new URL("./node_modules/axe-core/axe.min.js", import.meta.url), "utf8");
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const pg = await b.newPage({ viewport: { width: 820, height: 1180 } });
await pg.route(/wa\.me/, (r) => r.abort());
const errs = []; pg.on("pageerror", (e) => errs.push(e.message)); pg.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
await pg.goto("http://localhost:3399/menu", { waitUntil: "networkidle" }); await pg.waitForTimeout(1500);
const codes = ["en","it","ar","zh-CN","fr","es-MX","ko","tr","ja","ru","ml","hi"];
for (const c of codes) {
  await pg.evaluate((c) => localStorage.setItem("cafe360-menu-language", c), c);
  await pg.evaluate(() => localStorage.setItem("cafe360-cart-v1", JSON.stringify({ v: 1, lines: [{ id: "flat-white", qty: 2, options: { milk: "Oat Milk" }, note: "x" }, { id: "tuna-melt", qty: 1 }] })));
  await pg.reload({ waitUntil: "networkidle" }); await pg.waitForTimeout(1200);
  await pg.click(".mb-cart"); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => {
    const text = document.querySelector(".menu-app").innerText;
    const rawKeys = text.match(/\b(ui|products|categories)\.[a-z]|\{(name|n|phone)\}|\b[a-z]+[A-Z][a-zA-Z]+Aria\b/g) ?? [];
    return { lang: document.querySelector(".menu-app").lang, dir: document.querySelector(".menu-app").dir, rawKeys, h1: document.querySelector("h1").textContent, sample: document.querySelector('.mc[data-id="acai-bowl"] .card-name')?.textContent, cart: document.querySelector(".cart-title").textContent, total: document.querySelector(".cart-total strong").textContent, press: /press'?d|بريسد/i.test(text) };
  });
  await pg.screenshot({ path: `/private/tmp/claude-501/s/646833679141/scratchpad/p3/lang-${c}.png` });
  await pg.keyboard.press("Escape");
  console.log(c, JSON.stringify(r));
}
console.log("errors", errs);
// axe on English page and on open dialogs
await pg.evaluate(() => localStorage.setItem("cafe360-menu-language", "en"));
await pg.reload({ waitUntil: "networkidle" }); await pg.waitForTimeout(1200);
const run = async (label) => { await pg.addScriptTag({ content: axe }); const res = await pg.evaluate(async () => (await window.axe.run(document, { resultTypes: ["violations"] })).violations.map((v) => `${v.impact} ${v.id} (${v.nodes.length}) ${v.nodes.slice(0,2).map(n=>n.target.join(" ")).join(", ")}`)); console.log("axe", label, res.length ? res : "none"); };
await run("menu");
await pg.locator('.mc[data-id="acai-bowl"] .card-more').first().click(); await pg.waitForTimeout(600); await run("details open");
await pg.keyboard.press("Escape");
await pg.locator('.mc[data-id="flat-white"] .card-opt').click(); await pg.waitForTimeout(500); await run("customise dialog"); await pg.keyboard.press("Escape");
await pg.click(".mb-cart"); await pg.waitForTimeout(500); await run("cart"); await pg.keyboard.press("Escape");
await pg.click(".mb-lang"); await pg.waitForTimeout(400); await run("language"); await pg.keyboard.press("Escape");
await pg.evaluate(() => localStorage.setItem("cafe360-menu-language", "ar")); await pg.reload({ waitUntil: "networkidle" }); await pg.waitForTimeout(1300); await run("arabic");
await pg.evaluate(() => { localStorage.clear(); });
await b.close();
