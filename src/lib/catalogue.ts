import { categoryName, menu, menuCategories } from "@/data/menu";
import type { Product } from "@/data/products";
import { searchProducts, type MenuQuery } from "./menu-search";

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
export type PublicProduct = Pick<Product, "id" | "name" | "categorySlug" | "subcategory" | "description" | "price" | "currency" | "image"> &
  Partial<Pick<Product, "size" | "ingredients" | "nutrition">> & { categoryName: string };

const toPublic = (p: Product): PublicProduct => ({
  id: p.id,
  name: p.name,
  categorySlug: p.categorySlug,
  categoryName: categoryName(p.categorySlug),
  subcategory: p.subcategory,
  description: p.description,
  price: p.price,
  currency: p.currency,
  image: p.image,
  ...(p.size ? { size: p.size } : {}),
  ...(p.ingredients?.length ? { ingredients: p.ingredients } : {}),
  ...(p.nutrition ? { nutrition: p.nutrition } : {}),
});

/** The matching products, in menu order. The rules are lib/menu-search.ts, the same as the page's. */
export async function searchMenu(query: MenuQuery): Promise<PublicProduct[]> {
  return searchProducts(await getMenu(), query).map(toPublic);
}
