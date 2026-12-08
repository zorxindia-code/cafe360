import { chromium, webkit } from "playwright";
const engine = process.argv[2] ?? "chromium";
const [W, H] = (process.argv[3] ?? "768x1024").split("x").map(Number);
const SHOTS = "/private/tmp/claude-501/s/646833679141/scratchpad/p3/j";
const b = await (engine === "webkit" ? webkit.launch() : chromium.launch({ executablePath: process.env.CHROMIUM_PATH }));
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: engine === "webkit" && W < 1100, isMobile: false });
const pg = await ctx.newPage();
const errors = [], wa = [];
pg.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
pg.on("pageerror", (e) => errors.push("pageerror: " + e.message));
// Never reach WhatsApp: any request there is recorded and refused
await ctx.route(/wa\.me|whatsapp\.com/, (r) => { wa.push(r.request().url()); r.abort(); });
const ok = (c, msg) => { console.log((c ? "PASS " : "FAIL ") + msg); if (!c) process.exitCode = 1; };
const shot = (n) => pg.screenshot({ path: `${SHOTS}-${engine}-${W}-${n}.png` });

await pg.goto("http://localhost:3399/menu", { waitUntil: "networkidle" });
await pg.waitForTimeout(1500);
await pg.evaluate(() => localStorage.clear());
await pg.reload({ waitUntil: "networkidle" }); await pg.waitForTimeout(1200);

// 1. Add a sandwich from its card, step to 3, back to 2
await pg.click('button.chips button, .mb-cats button:has-text("Sandwiches")');
await pg.waitForTimeout(1500);
ok(new URL(pg.url()).searchParams.get("category") === "sandwiches", "category in the address");
const tuna = pg.locator('.mc[data-id="tuna-melt"]');
ok(await tuna.count() === 1, "Tuna Melt is on the menu");
ok((await tuna.locator(".card-price").textContent()).includes("39"), "Tuna Melt AED 39");
ok((await tuna.locator(".card-nutri").textContent()).includes("838 kcal"), "Tuna Melt nutrition on card");
await tuna.locator(".add-b").click();
await tuna.locator('.step-b').last().click();
await tuna.locator('.step-b').last().click();
ok((await tuna.locator(".step-n").textContent()) === "3", "stepper to 3");
await tuna.locator('.step-b').first().click();
ok((await tuna.locator(".step-n").textContent()) === "2", "stepper back to 2");
ok((await pg.locator(".mb-cart-n").textContent()) === "2", "cart count 2");
await shot("1-sandwiches");

// 2. Back returns to All
await pg.goBack(); await pg.waitForTimeout(1200);
ok(!new URL(pg.url()).searchParams.get("category") && await pg.locator('.mb-cats button[aria-pressed="true"]').textContent() === "All", "Back returns to All");
await pg.goForward(); await pg.waitForTimeout(1200);
ok(new URL(pg.url()).searchParams.get("category") === "sandwiches", "Forward returns to Sandwiches");

// 3. Customise a Flat White: Honduras (+2), Oat (+5), Hazelnut (+5) = 24 + 12 = 36, two of them, with a note
await pg.click('.mb-cats button:has-text("Hot Beverages")'); await pg.waitForTimeout(1500);
const fw = pg.locator('.mc[data-id="flat-white"]');
await fw.locator(".card-opt").click();
const d = pg.locator("dialog.sheet[open]");
await d.waitFor();
await d.locator('label:has-text("Honduras")').click();
await d.locator('label:has-text("Oat Milk")').click();
await d.locator('label:has-text("Hazelnut")').click();
await d.locator("textarea").fill("Extra hot, please");
await d.locator(".step-b").last().click();
ok((await d.locator('button[type="submit"]').textContent()).includes("72"), "dialog total 2 × 36 = 72");
await shot("2-customise");
await d.locator('button[type="submit"]').click();
await pg.waitForTimeout(300);
// and one standard Flat White from the card: a separate line
await fw.locator(".add-b").click();
ok((await fw.locator(".mc-badge").textContent()).includes("3"), "Flat White badge: 3 in cart");

// 4. Cart: lines, totals, WhatsApp link
await pg.click(".mb-cart"); await pg.waitForTimeout(500);
const cart = pg.locator("dialog.cart-d[open]");
ok(await cart.locator(".cl").count() === 3, "three lines (tuna ×2, flat white custom ×2, flat white ×1)");
const total = await cart.locator(".cart-total strong").textContent();
ok(total.includes("174"), `total 78 + 72 + 24 = 174 (${total})`);
const href = await cart.locator('[data-testid="order-whatsapp"]').getAttribute("href");
const msg = decodeURIComponent(href.split("text=")[1]);
ok(href.startsWith("https://wa.me/971556838426?text="), "WhatsApp number");
ok(msg.includes("2 × Tuna Melt — AED 78") && msg.includes("Beans: Honduras (+AED 2), Milk: Oat Milk (+AED 5), Syrup: Hazelnut (+AED 5)") && msg.includes("Note: Extra hot, please") && msg.includes("Total: AED 174"), "message itemised");
ok(!/press/i.test(msg) && !/received|confirmed/i.test(msg.replace("confirm my order", "")), "no PRESS'D, no claim of receipt");
await shot("3-cart");
// Edit the custom line: back to Fresh Milk (-5 each) → 2 × 31 = 62, total 164
await cart.locator(".cl").nth(1).locator('.link-btn:has-text("Edit")').click();
const e = pg.locator("dialog.sheet[open]");
await e.locator('label:has-text("Fresh Milk")').click();
await e.locator('button[type="submit"]').click(); await pg.waitForTimeout(300);
ok((await cart.locator(".cart-total strong").textContent()).includes("164"), "edited line re-priced, total 164");
// Remove one tuna with the stepper; remove standard flat white line
await cart.locator(".cl").first().locator(".step-b").first().click();
ok((await cart.locator(".cart-total strong").textContent()).includes("125"), "tuna −1: total 125");
// Summary fallback
await cart.locator('.link-btn:has-text("Show the order")').click();
ok((await cart.locator(".cart-summary pre").textContent()).includes("Total: AED 125"), "order summary shown");
await pg.keyboard.press("Escape"); await pg.waitForTimeout(300);

// 5. Persistence and a stale price in storage is ignored
await pg.evaluate(() => { const c = JSON.parse(localStorage.getItem("cafe360-cart-v1")); c.lines.push({ id: "tuna-melt", qty: 1, price: 1 }, { id: "no-such-product", qty: 2 }, { id: "orange", qty: -4 }); localStorage.setItem("cafe360-cart-v1", JSON.stringify(c)); });
await pg.reload({ waitUntil: "networkidle" }); await pg.waitForTimeout(1500);
ok((await pg.locator(".mb-cart-n").textContent()) === "5", `after reload: 5 items (tuna 1+1 merged, custom 2, flat white 1) (${await pg.locator(".mb-cart-n").textContent()})`);
ok(new URL(pg.url()).searchParams.get("category") === "hot-beverages", "refresh keeps the category");

// 6. Arabic: RTL, translated, cart kept
await pg.click(".mb-lang"); await pg.locator('dialog.sheet-lang[open] button[lang="ar"]').click(); await pg.waitForTimeout(800);
ok(await pg.locator(".menu-app").getAttribute("dir") === "rtl" && await pg.locator(".menu-app").getAttribute("lang") === "ar", "Arabic: dir rtl, lang ar");
ok((await pg.locator(".mb-cart-n").textContent()) === "5", "cart kept after language change");
ok(await pg.evaluate(() => getComputedStyle(document.querySelector(".brand")).direction) === "ltr", "site bar stays left to right");
await pg.fill("#menu-q", "لاتيه"); await pg.waitForTimeout(900);
ok(await pg.locator(".mc").count() > 0, `Arabic search finds lattes (${await pg.locator(".mc").count()})`);
await pg.fill("#menu-q", "latte"); await pg.waitForTimeout(900);
ok(await pg.locator(".mc").count() > 0, "English search still works in Arabic");
await pg.fill("#menu-q", ""); await pg.waitForTimeout(600);
await shot("4-arabic");
await pg.click(".mb-cart"); await pg.waitForTimeout(500);
await shot("5-arabic-cart");
const hrefAr = await pg.locator('dialog.cart-d[open] [data-testid="order-whatsapp"]').getAttribute("href");
ok(decodeURIComponent(hrefAr).includes("Menu language: Arabic (العربية)") && decodeURIComponent(hrefAr).includes("Tuna Melt"), "message stays English for staff, notes the language");
// New order asks first
await pg.locator("dialog.cart-d[open] .cart-new .link-btn").click();
await pg.locator("dialog.cart-d[open] .cart-confirm .btn-line").click();
ok((await pg.locator(".mb-cart-n").textContent()) === "5", "Keep my order keeps it");
await pg.locator("dialog.cart-d[open] .cart-new .link-btn").click();
await pg.locator("dialog.cart-d[open] .cart-confirm .btn:not(.btn-line)").click();
ok((await pg.locator(".mb-cart-n").textContent()) === "0", "Clear cart empties it");
await pg.keyboard.press("Escape");
await pg.reload({ waitUntil: "networkidle" }); await pg.waitForTimeout(1500);
ok(await pg.locator(".menu-app").getAttribute("lang") === "ar", "language remembered after reload");
await pg.evaluate(() => localStorage.setItem("cafe360-menu-language", "en"));

ok(wa.length === 0, "no request reached WhatsApp");
ok(errors.length === 0, "no console errors " + errors.join(" | "));
await b.close();
