import { findProduct, optionsFor, type OptionGroup } from "@/data/menu";
import type { Product } from "@/data/products";

/**
 * The order, as plain data and pure functions (no browser, no React), so the arithmetic can be
 * tested on its own.
 *
 * A line is one product with one set of choices and one note. Its identity is all three, so a Flat
 * White with oat milk and a plain Flat White are two lines, each with its own quantity and price.
 * (PRESS'D keyed lines by product alone, so a second variant replaced the first and could be charged
 * at the wrong price.) Only IDs, choices, notes and quantities are kept: prices are always read from
 * the current menu, never from storage. Amounts are whole dirhams, so the sums are exact.
 */
export type Choices = Partial<Record<OptionGroup, string>>;
export type CartLine = { id: string; qty: number; options?: Choices; note?: string };

export const MAX_QTY = 99;
export const NOTE_MAX = 500;

/** Spaces tidied, at most NOTE_MAX characters; empty means no note */
export const tidyNote = (s: string | undefined) => (s ?? "").replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, NOTE_MAX);

/**
 * Choices as stored: only real options of this product, and only those that differ from the
 * standard (first) one. Null when a choice is not on the menu.
 */
export function tidyChoices(p: Product, choices: Choices | undefined): Choices | undefined | null {
  const out: Choices = {};
  for (const [group, list] of optionsFor(p)) {
    const name = choices?.[group];
    if (name === undefined) continue;
    if (!list.some((o) => o.name === name)) return null;
    if (name !== list[0].name) out[group] = name;
  }
  if (choices) for (const g of Object.keys(choices)) if (!optionsFor(p).some(([group]) => group === g)) return null;
  return Object.keys(out).length ? out : undefined;
}

/** Every choice of a product, the standard ones filled in */
export const fullChoices = (p: Product, choices: Choices | undefined) =>
  optionsFor(p).map(([group, list]) => {
    const o = list.find((x) => x.name === choices?.[group]) ?? list[0];
    return { group, name: o.name, extra: o.extraPrice };
  });

export const lineKey = (l: Pick<CartLine, "id" | "options" | "note">) =>
  JSON.stringify([l.id, l.options?.beans ?? "", l.options?.milk ?? "", l.options?.syrup ?? "", l.note ?? ""]);

/** Price of one, with the extras of the chosen options */
export const unitPrice = (p: Product, choices: Choices | undefined) =>
  p.price + fullChoices(p, choices).reduce((sum, c) => sum + c.extra, 0);

export type PricedLine = CartLine & { key: string; product: Product; unit: number; total: number };
export function priced(lines: readonly CartLine[]): { lines: PricedLine[]; count: number; total: number } {
  const out: PricedLine[] = [];
  for (const l of lines) {
    const product = findProduct(l.id);
    if (!product) continue;
    const unit = unitPrice(product, l.options);
    out.push({ ...l, key: lineKey(l), product, unit, total: unit * l.qty });
  }
  return { lines: out, count: out.reduce((n, l) => n + l.qty, 0), total: out.reduce((n, l) => n + l.total, 0) };
}

const clampQty = (n: number) => Math.max(0, Math.min(MAX_QTY, Math.floor(n)));

/** A line made safe: known product, real options, tidy note, whole quantity. Null if it cannot be. */
export function cleanLine(raw: unknown): CartLine | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== "string") return null;
  const product = findProduct(r.id);
  if (!product) return null;
  const qty = typeof r.qty === "number" && Number.isFinite(r.qty) ? clampQty(r.qty) : 0;
  if (qty < 1) return null;
  const choicesIn = r.options && typeof r.options === "object" ? (r.options as Choices) : undefined;
  if (choicesIn && Object.values(choicesIn).some((v) => typeof v !== "string")) return null;
  const options = tidyChoices(product, choicesIn);
  if (options === null) return null;
  const note = tidyNote(typeof r.note === "string" ? r.note : "");
  return { id: product.id, qty, ...(options ? { options } : {}), ...(note ? { note } : {}) };
}

/** Lines read back from storage: unknown products and broken lines are left out, equal lines merged */
export function restore(raw: unknown): { lines: CartLine[]; dropped: number } {
  const list = raw && typeof raw === "object" && Array.isArray((raw as { lines?: unknown }).lines) ? (raw as { lines: unknown[] }).lines : [];
  let lines: CartLine[] = [];
  let dropped = 0;
  for (const r of list) {
    const l = cleanLine(r);
    if (l) lines = add(lines, l); else dropped++;
  }
  return { lines, dropped };
}

/** Adds a line, or more of an equal one */
export function add(lines: readonly CartLine[], line: CartLine): CartLine[] {
  const clean = cleanLine(line);
  if (!clean) return [...lines];
  const key = lineKey(clean);
  const i = lines.findIndex((l) => lineKey(l) === key);
  if (i < 0) return [...lines, clean];
  return lines.map((l, j) => (j === i ? { ...l, qty: clampQty(l.qty + clean.qty) } : l));
}

/** A new quantity for one line; 0 takes it away */
export function setQty(lines: readonly CartLine[], key: string, qty: number): CartLine[] {
  const q = clampQty(qty);
  return q < 1 ? lines.filter((l) => lineKey(l) !== key) : lines.map((l) => (lineKey(l) === key ? { ...l, qty: q } : l));
}

/** A line changed in the editor: it keeps its place, or joins an equal line that already exists */
export function replace(lines: readonly CartLine[], key: string, next: CartLine): CartLine[] {
  const clean = cleanLine(next);
  const i = lines.findIndex((l) => lineKey(l) === key);
  if (!clean || i < 0) return [...lines];
  const rest = lines.filter((_, j) => j !== i);
  const same = rest.findIndex((l) => lineKey(l) === lineKey(clean));
  if (same >= 0) return rest.map((l, j) => (j === same ? { ...l, qty: clampQty(l.qty + clean.qty) } : l));
  return [...rest.slice(0, i), clean, ...rest.slice(i)];
}
