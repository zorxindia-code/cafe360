import type { Product } from "@/data/products";
import { categoryName } from "@/data/menu";

/**
 * The menu search's matching rules, shared by the menu page (instant results while typing) and the
 * search endpoint (app/api/products/search), so both always find the same products.
 *
 * A product matches when its name, category, subcategory, description or ingredients contain every
 * word of the search, in any order, in any case, with or without accents, whole or in part
 * ("toast salm" finds "Avacado Toast with Salmon"). Results keep the menu's own order.
 */

/** The longest search accepted, in characters, after spaces are tidied */
export const MAX_QUERY = 100;

/** Lower case, accents dropped, runs of spaces as one, none at either end */
export const normalizeQuery = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();

const texts = new WeakMap<Product, string>();
const textOf = (p: Product) => {
  let t = texts.get(p);
  if (t === undefined) {
    t = normalizeQuery([p.name, categoryName(p.categorySlug), p.subcategory, p.description, ...(p.ingredients ?? [])].join(" "));
    texts.set(p, t);
  }
  return t;
};

export type MenuQuery = { q?: string; category?: string };

/** The products of one category ("" for all) that contain every word of q (an empty q matches all) */
export function searchProducts<T extends Product>(list: readonly T[], { q = "", category = "" }: MenuQuery): T[] {
  const words = normalizeQuery(q).split(" ").filter(Boolean);
  return list.filter((p) => (!category || p.categorySlug === category) && words.every((w) => textOf(p).includes(w)));
}
