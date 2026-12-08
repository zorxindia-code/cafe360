// CAFE360 menu: loading and accessibility checks (Phase 2). Local production build on :3399.
// Usage: node perf-a11y.mjs <out.json>   (needs playwright@1.64.1 and axe-core@4.13.0 outside the project)
import { chromium } from "playwright";
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const axeSrc = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const BASE = process.env.BASE || "http://localhost:3399";
const out = {};
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});

async function load(name, vp, throttle) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable"); await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  if (throttle) { await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 }); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); }
  await page.addInitScript(() => {
    window.__lcp = 0; window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto(BASE + "/menu", { waitUntil: "load", timeout: 120000 });
  await page.waitForTimeout(throttle ? 6000 : 2500);
  const m = await page.evaluate(() => {
    const nav = performance.getEntriesByType("navigation")[0];
    const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime;
    const by = {};
    for (const r of performance.getEntriesByType("resource")) {
      const t = /\.(webp|png|jpe?g|avif|svg)(\?|$)/.test(r.name) || r.initiatorType === "img" ? "image" : /\.css(\?|$)/.test(r.name) ? "css" : /\.js(\?|$)/.test(r.name) ? "js" : /\.(woff2?|ttf)(\?|$)/.test(r.name) ? "font" : /\.(mp4|webm)(\?|$)/.test(r.name) ? "video" : "other";
      by[t] = (by[t] || 0) + (r.transferSize || r.encodedBodySize || 0);
    }
    by.html = nav.transferSize;
    return { load: Math.round(nav.loadEventEnd), fcp: Math.round(fcp), lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(3), kb: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, Math.round(v / 1024)])), dom: document.getElementsByTagName("*").length, imgs: document.images.length, lazy: [...document.images].filter((i) => i.loading === "lazy").length, srcset: [...document.images].filter((i) => i.srcset).length };
  });
  out[name] = m;
  console.log(name, JSON.stringify(m));
  return { ctx, page };
}

const { ctx, page } = await load("ipad-768x1024", { width: 768, height: 1024 }, false);
// Scroll the whole catalogue (Show more until all are shown) and count image bytes
for (let k = 0; k < 6; k++) { const more = page.locator(".menu-foot .btn"); if (!(await more.count())) break; await more.click(); await page.waitForTimeout(200); }
const H = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < H; y += 600) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(120); }
await page.waitForTimeout(1500);
out.afterScrollImagesKB = await page.evaluate(() => Math.round(performance.getEntriesByType("resource").filter((r) => /\.(webp|png|jpe?g)/.test(r.name)).reduce((a, r) => a + (r.transferSize || r.encodedBodySize), 0) / 1024));
console.log("images after scrolling all 96:", out.afterScrollImagesKB, "KB");
// Accessibility: the menu page, then with one product's details open
await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(600);
await page.addScriptTag({ content: axeSrc });
const axe = (sel) => page.evaluate(async (sel) => { const r = await window.axe.run(document.querySelector(sel), { resultTypes: ["violations"] }); return r.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, help: v.help, sample: v.nodes.slice(0, 2).map((n) => n.target.join(" ")) })); }, sel);
out.axeMenu = await axe("#main");
await page.locator(".card .card-more").first().click(); await page.waitForTimeout(900);
out.axeDetails = await axe("#main");
console.log("axe menu", JSON.stringify(out.axeMenu)); console.log("axe details", JSON.stringify(out.axeDetails));
// Keyboard: tab stops from the top of the page to the first product, and in total
await page.keyboard.press("Escape"); await page.goto(BASE + "/menu", { waitUntil: "networkidle" }); await page.waitForTimeout(1500);
out.keyboard = await page.evaluate(() => {
  const f = [...document.querySelectorAll("a[href],button,input,select,textarea,[tabindex]")].filter((e) => e.tabIndex >= 0 && !e.closest("[hidden],[inert]") && getComputedStyle(e).visibility !== "hidden" && e.getClientRects().length);
  const first = f.findIndex((e) => e.closest(".card"));
  return { tabStops: f.length, beforeFirstProduct: first, perCard: document.querySelector(".card") ? [...document.querySelector(".card").querySelectorAll("a[href],button,input,[tabindex]")].filter((e) => e.tabIndex >= 0).length : 0 };
});
console.log("keyboard", JSON.stringify(out.keyboard));
await ctx.close();
const t = await load("ipad-768x1024-slow4g-4xcpu", { width: 768, height: 1024 }, true); await t.ctx.close();
const p = await load("phone-390x844", { width: 390, height: 844 }, false); await p.ctx.close();
await browser.close();
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
