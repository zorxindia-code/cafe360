import { menu as P } from "/Users/ihsan/Documents/pressd-nextjs/data/menu.ts";
import { products as C, drinkOptions } from "/Users/ihsan/Documents/CAFE360/src/data/products.ts";
import fs from "node:fs";
const pres = [];
P.forEach((cat, ci) => cat.items.forEach((it, ii) => pres.push({ id: it[7], name: it[0], description: it[1], price: it[2], image: it[3], tag: it[4], details: it[5], column: it[6], categorySlug: cat.slug, categoryName: cat.category, order: pres.length })));
const caf = C.map((p, i) => ({ ...p, order: i }));
fs.writeFileSync("pressd.json", JSON.stringify(pres, null, 1));
fs.writeFileSync("cafe.json", JSON.stringify(caf, null, 1));
console.log("pressd", pres.length, "cafe", caf.length, "cats", P.map(c=>`${c.slug}:${c.items.length}`).join(" "));
