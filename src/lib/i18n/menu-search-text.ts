import type { Product } from "@/data/products";
import type { ExtraText } from "@/lib/menu-search";
import { textsFor, type Dict } from "./menu-locales";

/** One search text function per language, made once, so its cache lasts */
const made = new WeakMap<Dict, ExtraText>();
export function translatedText(dict: Dict): ExtraText {
  let f = made.get(dict);
  if (!f) {
    const t = textsFor(dict);
    f = (p: Product) => {
      const x = t.product(p);
      return [x.name, x.description, ...(x.ingredients ?? []), t.category(p.categorySlug), t.subcategory(p.subcategoryId)].join(" ");
    };
    made.set(dict, f);
  }
  return f;
}
