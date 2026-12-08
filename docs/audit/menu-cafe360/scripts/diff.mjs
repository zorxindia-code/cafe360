import fs from "node:fs";
const P = JSON.parse(fs.readFileSync("pressd.json")), C = JSON.parse(fs.readFileSync("cafe.json")), X = JSON.parse(fs.readFileSync("xl.json"));
const norm = (s) => String(s ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const base = (s) => (s ? s.split("/").pop() : null);
const num = (s) => (s == null || s === "" ? null : parseFloat(String(s).replace(/,/g, "")));
const pById = new Map(P.map((p) => [p.id, p])), cById = new Map(C.map((p) => [p.id, p]));
// Excel rows (Updated workbook)
const avail = X["PRESSD_Nutritional_Information_Updated (1).xlsx|Nutrition Data Available"].slice(4);
const todo = X["PRESSD_Nutritional_Information_Updated (1).xlsx|Client to Complete"].slice(4);
const pByName = { get: (n, sub) => P.find((p) => norm(p.name) === n && p.column === sub) ?? P.find((p) => norm(p.name) === n) };
const xl = {}; const unmatched = [];
for (const r of avail) { const p = pByName.get(norm(r[2]), r[1]); if (!p) { unmatched.push(r[2]); continue; } xl[p.id] = { sheet: "available", cat: r[0], sub: r[1], price: r[3], kcal: r[4], protein: r[5], carbs: r[6], other: r[7], source: r[8] }; }
for (const r of todo) { const p = pByName.get(norm(r[2]), r[1]); if (!p) { unmatched.push(r[2]); continue; } xl[p.id] = { sheet: "todo", cat: r[0], sub: r[1], kcal: r[3], protein: r[4], carbs: r[5], fat: r[6], fibre: r[7], other: r[8], remark: r[9] }; }
const custP = (p) => (p.column === "Protein Shakes" ? "milk-only" : ["hot-beverages", "ice-beverages"].includes(p.categorySlug) ? "full" : "none");
const custC = (p) => (p.categorySlug === "hot-beverages" || p.categorySlug === "ice-beverages" ? "full" : p.subcategory === "Protein Shakes" ? "milk-only" : "none");
const hiddenC = new Set(["press-d-frappe"]);
const ids = [...new Set([...P.map((p) => p.id), ...C.map((p) => p.id)])];
const rows = []; const counts = {};
const bump = (k) => (counts[k] = (counts[k] || 0) + 1);
// order within subcategory
const rank = (list, p, key) => list.filter((x) => x.categorySlug === p.categorySlug && x[key] === p[key]).indexOf(p) + 1;
for (const id of ids) {
  const p = pById.get(id), c = cById.get(id), d = [];
  if (!p) { d.push(["presence", "—", "CAFE360 only"]); bump("presence"); }
  else if (!c) { d.push(["presence", "PRESS'D only", "—"]); bump("presence"); }
  else {
    const add = (f, a, b) => { d.push([f, a, b]); bump(f); };
    if (p.name !== c.name) add("name", p.name, c.name);
    if (p.price !== c.price) add("price", p.price, c.price);
    if (p.categorySlug !== c.categorySlug) add("category", p.categorySlug, c.categorySlug);
    if (p.column !== c.subcategory) add("subcategory", p.column, c.subcategory);
    if (p.description !== c.description) add("description", p.description, c.description);
    const pi = p.details.ingredients ?? [], ci = c.ingredients ?? [];
    if (JSON.stringify(pi) !== JSON.stringify(ci)) add("ingredients", `${pi.length}: ${pi.join(", ")}`, `${ci.length}: ${ci.join(", ")}`);
    for (const k of ["calories", "protein", "carbohydrates"]) { const a = p.details[k] ?? null, b = c.nutrition?.[k] ?? null; if (num(a) !== num(b)) add(`nutrition.${k}`, a, b); }
    for (const k of ["fat", "fibre"]) { if (p.details[k] != null && !(c.nutrition && k in c.nutrition)) add(`nutrition.${k}`, p.details[k], null); }
    if ((p.details.size ?? null) !== (c.size ?? null)) add("size", p.details.size ?? null, c.size ?? null);
    if ((p.tag || "") !== (c.badge || "")) add("dietary tag", p.tag || "", c.badge || "");
    if (base(p.image) !== base(c.image)) add("image", base(p.image), base(c.image));
    if (custP(p) !== custC(c)) add("customisation", custP(p), custC(c));
    const rp = P.indexOf(p) - P.findIndex((x) => x.categorySlug === p.categorySlug), rc = C.indexOf(c) - C.findIndex((x) => x.categorySlug === c.categorySlug);
    if (rp !== rc) add("order in category", rp + 1, rc + 1);
    if (hiddenC.has(id)) add("availability", "shown", "hidden");
  }
  rows.push({ id, p, c, d, xl: xl[id] });
}
fs.writeFileSync("diff.json", JSON.stringify({ rows: rows.map(({ id, d, xl }) => ({ id, d, xl })), counts }, null, 1));
console.log("ids", ids.length, "excel unmatched", unmatched);
console.log(counts);
console.log("identical:", rows.filter((r) => !r.d.length).length, " differing:", rows.filter((r) => r.d.length).length);
// nutrition sources in PRESS'D
const s = { onRecord: 0, estimate: {}, notFilled: 0, noExcel: 0, pressdHasKcal: 0 };
for (const p of P) { if (p.details.calories) s.pressdHasKcal++; const x = xl[p.id]; if (!x) { s.noExcel++; continue; } if (x.sheet === "available") s.onRecord++; else if (/NOT FILLED/.test(x.remark || "")) s.notFilled++; else { const m = (x.remark || "").match(/ESTIMATE \((\w+)/); s.estimate[m?.[1]] = (s.estimate[m?.[1]] || 0) + 1; } }
console.log(s, "cafe kcal", C.filter((c) => c.nutrition?.calories).length, "cafe any nutrition", C.filter((c) => c.nutrition).length);
console.log("no-excel ids", P.filter((p) => !xl[p.id]).map((p) => p.id));
console.log("excel price mismatches", P.filter((p) => xl[p.id]?.price != null && xl[p.id].price !== p.price).map((p) => [p.id, p.price, xl[p.id].price]));
console.log("excel cat/sub mismatches", P.filter((p) => xl[p.id] && (xl[p.id].sub !== p.column)).map((p) => [p.id, p.column, xl[p.id].sub]));
// estimates published by PRESS'D: compare values
const est = P.filter((p) => xl[p.id]?.sheet === "todo" && p.details.calories);
console.log("pressd shows estimate-sourced nutrition:", est.length, "e.g.", est.slice(0, 3).map((p) => [p.id, p.details.calories, xl[p.id].kcal]));
const avMis = P.filter((p) => xl[p.id]?.sheet === "available" && num(p.details.calories) !== num(xl[p.id].kcal)).map((p) => [p.id, p.details.calories, xl[p.id].kcal]);
console.log("on-record kcal mismatch", avMis);
console.log("tags", P.reduce((a, p) => ((a[p.tag || "none"] = (a[p.tag || "none"] || 0) + 1), a), {}), C.reduce((a, p) => ((a[p.badge || "none"] = (a[p.badge || "none"] || 0) + 1), a), {}));
