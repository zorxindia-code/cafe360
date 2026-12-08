import { chromium } from "playwright";
import fs from "node:fs";
const OUT = "/Users/ihsan/Documents/CAFE360/docs/audit/menu-cafe360/screenshots/implementation";
const B = "http://localhost:3399";
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const res = { visibility: [], checks: [] };
const ok = (c, m) => { res.checks.push((c ? "PASS " : "FAIL ") + m); console.log((c ? "PASS " : "FAIL ") + m); };
const page = async (w, h) => { const ctx = await b.newContext({ viewport: { width: w, height: h } }); await ctx.route(/wa\.me|whatsapp\.com/, (r) => r.abort()); const p = await ctx.newPage(); return p; };
const open = async (p, path = "/menu") => { await p.goto(B + path, { waitUntil: "networkidle" }); await p.waitForTimeout(1800); };

// Visibility on every tablet viewport: landing on a category (products start under the bar)
const tablets = [[744,1133],[768,1024],[810,1080],[820,1180],[834,1194],[1024,1366],[1032,1376],[1133,744],[1024,768],[1080,810],[1180,820],[1194,834],[1366,1024],[1376,1032],[600,960],[800,1280],[960,600],[1280,800]];
for (const [w, h] of tablets) {
  const p = await page(w, h);
  await open(p, "/menu?category=fresh-start");
  const m = await p.evaluate(() => {
    const bar = document.querySelector(".menu-bar").getBoundingClientRect();
    const cards = [...document.querySelectorAll(".mc")].map((c) => c.getBoundingClientRect());
    const full = cards.filter((r) => r.top >= bar.bottom - 1 && r.bottom <= innerHeight + 1).length;
    const part = cards.filter((r) => r.bottom > bar.bottom && r.top < innerHeight).length;
    return { cols: getComputedStyle(document.querySelector(".cards")).gridTemplateColumns.split(" ").length, cardW: Math.round(cards[0].width), cardH: Math.round(cards[0].height), bar: Math.round(bar.height), full, part, nav: document.querySelector(".brand").dataset.nav };
  });
  res.visibility.push({ w, h, ...m });
  console.log(`${w}x${h}`, JSON.stringify(m));
  await p.context().close();
}

// Screenshots
let p = await page(820, 1180);
await open(p); await p.screenshot({ path: `${OUT}/01-ipad-portrait-820x1180.png` });
await open(p, "/menu?category=hot-beverages"); await p.screenshot({ path: `${OUT}/06-sticky-search-categories-820x1180.png` });
// Subcategory navigation: Teas lands under the bar, marked current
await p.locator('.mb-subs button[data-sub="teas"]').click(); await p.waitForTimeout(1600);
const sub = await p.evaluate(() => ({ cur: document.querySelector('.mb-subs [aria-current="true"]')?.dataset.sub, gap: Math.round(document.getElementById("s-teas").getBoundingClientRect().top - document.querySelector(".menu-bar").getBoundingClientRect().bottom), url: location.search, end: Math.abs(scrollY - (document.documentElement.scrollHeight - innerHeight)) < 2 }));
ok(sub.cur === "teas" && sub.gap >= 0 && (sub.gap < 40 || sub.end) && sub.url.includes("section=teas"), `subcategory Teas (last section): current, ${sub.gap}px under the bar${sub.end ? " at the page end" : ""}, ${sub.url}`);
await p.locator('.mb-subs button[data-sub="coffee"]').click(); await p.waitForTimeout(1600);
const g3 = await p.evaluate(() => ({ cur: document.querySelector('.mb-subs [aria-current="true"]')?.dataset.sub, gap: Math.round(document.getElementById("s-coffee").getBoundingClientRect().top - document.querySelector(".menu-bar").getBoundingClientRect().bottom) }));
ok(g3.cur === "coffee" && g3.gap >= 0 && g3.gap < 40, `subcategory Coffee (going up): current, ${g3.gap}px under the bar`);
await p.locator('.mb-subs button[data-sub="teas"]').click(); await p.waitForTimeout(1600);
await p.screenshot({ path: `${OUT}/07-subcategory-navigation-820x1180.png` });
// Refresh returns to the section start
await p.reload({ waitUntil: "networkidle" }); await p.waitForTimeout(2200);
const gap2 = await p.evaluate(() => ({ gap: Math.round(document.getElementById("s-teas").getBoundingClientRect().top - document.querySelector(".menu-bar").getBoundingClientRect().bottom), end: Math.abs(scrollY - (document.documentElement.scrollHeight - innerHeight)) < 2 }));
ok(gap2.gap >= -2 && (gap2.gap < 40 || gap2.end), `refresh returns to the Teas section (${gap2.gap}px${gap2.end ? ", page end" : ""})`);
// Search + category combination
await open(p, "/menu?category=smoothies&q=mango");
const mango = await p.evaluate(() => [...document.querySelectorAll(".mc")].map((c) => c.dataset.id));
ok(mango.includes("mango-mania") && mango.length === 2, `search + category: mango in Smoothies → ${mango} (Strawberry Fusion lists mango)`);
await open(p, "/menu?category=smoothies");
await p.screenshot({ path: `${OUT}/08-direct-nutrition-820x1180.png` });
ok(await p.locator(".card-nutri").count() === 5, "nutrition on the 5 smoothie cards with confirmed values (Ruby is unconfirmed)");
ok(await p.evaluate(() => !document.body.innerText.match(/\b0 kcal|\bVG?\b(?= ·| \n)/)), "no 0 kcal, no V/VG tags");
// Details overlay
await p.locator('.mc[data-id="mango-mania"] .card-more').first().click(); await p.waitForTimeout(700);
await p.screenshot({ path: `${OUT}/09-details-overlay-820x1180.png` });
await p.keyboard.press("Escape"); await p.waitForTimeout(500);
// Customisation
await open(p, "/menu?category=protein-shakes-bars");
await p.locator(".mc").first().locator(".card-opt").click(); await p.waitForTimeout(500);
ok(await p.locator("dialog.sheet[open] fieldset").count() === 1, "protein shake: milk only");
await p.locator('dialog.sheet[open] label:has-text("Almond Milk")').click();
await p.screenshot({ path: `${OUT}/10-customisation-820x1180.png` });
await p.locator('dialog.sheet[open] button[type="submit"]').click(); await p.waitForTimeout(300);
// Steppers active on cards
await p.locator(".mc").nth(1).locator(".add-b").click();
await p.locator(".mc").nth(1).locator(".step-b").last().click();
await p.locator(".mc").nth(2).locator(".add-b").click();
await p.screenshot({ path: `${OUT}/11-quantity-steppers-820x1180.png` });
// Cart
await p.click(".mb-cart"); await p.waitForTimeout(500);
await p.screenshot({ path: `${OUT}/12-cart-820x1180.png` });
// WhatsApp cannot open: link clicked, request blocked, cart kept
const before = await p.locator(".mb-cart-n").textContent();
const [popup] = await Promise.all([p.context().waitForEvent("page", { timeout: 3000 }).catch(() => null), p.locator('[data-testid="order-whatsapp"]').click()]);
await p.waitForTimeout(600); if (popup) await popup.close();
ok((await p.locator(".mb-cart-n").textContent()) === before && await p.locator("dialog.cart-d[open] .cl").count() === 3, `WhatsApp blocked: cart kept (${before} items)`);
await p.locator('.link-btn:has-text("Show the order")').click(); await p.waitForTimeout(300);
await p.locator(".cart-summary").scrollIntoViewIfNeeded();
await p.screenshot({ path: `${OUT}/15-whatsapp-order-preview-820x1180.png` });
fs.writeFileSync(OUT + "/../../whatsapp-message-example.txt", decodeURIComponent((await p.locator('[data-testid="order-whatsapp"]').getAttribute("href")).split("text=")[1]));
await p.keyboard.press("Escape");
// Language selector, Arabic
await p.click(".mb-lang"); await p.waitForTimeout(400);
await p.screenshot({ path: `${OUT}/13-language-selector-820x1180.png` });
await p.locator('dialog.sheet-lang[open] button[lang="ar"]').click(); await p.waitForTimeout(900);
await open(p, "/menu?category=fresh-start");
await p.screenshot({ path: `${OUT}/14-arabic-rtl-820x1180.png` });
// Long translated names (Malayalam): nothing overflows its card
await p.evaluate(() => localStorage.setItem("cafe360-menu-language", "ml")); await open(p, "/menu");
const over = await p.evaluate(() => [...document.querySelectorAll(".mc")].filter((c) => [...c.querySelectorAll(".card-name,.card-price,.add-b,.step,.card-more")].some((e) => { const x = e.getBoundingClientRect(), r = c.getBoundingClientRect(); return x.left < r.left - 1 || x.right > r.right + 1 || (e.matches(".card-name") && e.scrollWidth > e.clientWidth + 3); })).map((c) => c.dataset.id));
ok(over.length === 0 && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Malayalam long names fit (${over})`);
await p.evaluate(() => localStorage.clear());
await p.context().close();

for (const [n, w, h, path] of [["02-ipad-landscape-1180x820", 1180, 820], ["03-samsung-tablet-800x1280", 800, 1280], ["04-desktop-1440x900", 1440, 900], ["05-mobile-390x844", 390, 844]]) {
  p = await page(w, h); await open(p, "/menu?category=fresh-start"); await p.screenshot({ path: `${OUT}/${n}.png` }); await p.context().close();
}
fs.writeFileSync("/Users/ihsan/Documents/CAFE360/docs/audit/menu-cafe360/implementation-results.json", JSON.stringify(res, null, 1));
await b.close();
