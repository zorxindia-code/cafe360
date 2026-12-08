import { categoryName, menu, menuCategories } from "@/data/menu";
import type { Product } from "@/data/products";
import { searchProducts, type MenuQuery } from "./menu-search";
import { isLocale, loadDict, type LocaleCode } from "./i18n/menu-locales";
import { translatedText } from "./i18n/menu-search-text";

/**
 * The menu as the server reads it. Today that is the same TypeScript data the pages are built from
 * (src/data/products.ts and categories.ts), so there is one catalogue. If the menu moves to a
 * database or CMS, these functions are the only place that changes: the search endpoint keeps its
 * address, parameters and answer.
 */
export async function getMenu(): Promise<readonly Product[]> {
  return menu;
}

export async function getCategories(): Promise<{ slug: string; name: string }[]> {
  return menuCategories.map((c) => ({ slug: c.slug, name: c.name }));
}

/** What the search endpoint gives out about a product: what the menu page shows, nothing internal */
export type PublicProduct = Pick<Product, "id" | "name" | "categorySlug" | "subcategoryId" | "subcategory" | "description" | "price" | "currency" | "image"> &
  Partial<Pick<Product, "size" | "ingredients" | "nutrition">> & { categoryName: string };

const toPublic = (p: Product): PublicProduct => ({
  id: p.id,
  name: p.name,
  categorySlug: p.categorySlug,
  categoryName: categoryName(p.categorySlug),
  subcategoryId: p.subcategoryId,
  subcategory: p.subcategory,
  description: p.description,
  price: p.price,
  currency: p.currency,
  image: p.image,
  ...(p.size ? { size: p.size } : {}),
  ...(p.ingredients?.length ? { ingredients: p.ingredients } : {}),
  ...(p.nutrition ? { nutrition: p.nutrition } : {}),
});

export const isMenuLanguage = (v: string): v is LocaleCode => isLocale(v);

/**
 * The matching products, in menu order. The rules are lib/menu-search.ts, the same as the page's.
 * With a language other than English, its translations are searched as well as the English text.
 * The answer itself stays in English; the page shows its own translations.
 */
export async function searchMenu(query: MenuQuery, lang: LocaleCode = "en"): Promise<PublicProduct[]> {
  const extra = lang === "en" ? undefined : translatedText(await loadDict(lang));
  return searchProducts(await getMenu(), query, extra).map(toPublic);
}
