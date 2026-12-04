import { categories } from "./categories";
import { products, drinkOptions, type Product } from "./products";
import { productPhotos } from "./product-photos";

/** Not shown to the public until it has a CAFE360 name. */
const hidden = new Set(["press-d-frappe"]);

export const menu = products.filter((p) => !hidden.has(p.id));
export const menuCategories = categories.filter((c) => menu.some((p) => p.categorySlug === c.slug));
export const byId = (id: string): Product => {
  const p = menu.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown product: ${id}`);
  return p;
};
export const photoOf = (p: Product) => (p.image ? productPhotos[p.image] : undefined);
export const categoryName = (slug: string) => categories.find((c) => c.slug === slug)?.name ?? "";

/** Same rule as the source menu: all hot and iced drinks, plus milk for protein shakes. */
export const optionsFor = (p: Product) =>
  p.categorySlug === "hot-beverages" || p.categorySlug === "ice-beverages"
    ? [["Beans", drinkOptions.beans], ["Milk", drinkOptions.milk], ["Syrup", drinkOptions.syrup]] as const
    : p.subcategory === "Protein Shakes" ? [["Milk", drinkOptions.milk]] as const : [];

const tones = ["yellow", "apricot", "pink", "lavender", "blue", "green", "grey", "red"] as const;
/** Tile colour by position, so neighbours differ in 2 and 3 columns. */
export const tileTone = (i: number) => tones[i % tones.length];
/** Steady colour for a product tile, so neighbours in the menu differ. */
export const toneOf = (p: Product) => tones[menu.indexOf(p) % tones.length];
