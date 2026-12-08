import { categories } from "./categories";
import { products, drinkOptions, type Product } from "./products";
import { productPhotos } from "./product-photos";

/** Not shown to the public until it has a CAFE360 name (its PRESS'D name is a brand name). */
const hidden = new Set(["press-d-frappe"]);

export const menu = products.filter((p) => !hidden.has(p.id));
export const menuCategories = categories.filter((c) => menu.some((p) => p.categorySlug === c.slug));
export const byId = (id: string): Product => {
  const p = menu.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown product: ${id}`);
  return p;
};
export const findProduct = (id: string): Product | undefined => menu.find((x) => x.id === id);
export const photoOf = (p: Product) => (p.image ? productPhotos[p.image] : undefined);
export const categoryName = (slug: string) => categories.find((c) => c.slug === slug)?.name ?? "";

export type OptionGroup = "beans" | "milk" | "syrup";
/**
 * The choices a product offers, as PRESS'D set them: beans, milk and syrup for every hot and iced
 * drink; milk alone for protein shakes; nothing for the rest. The first option of each is the
 * standard one, at no extra charge.
 */
export const optionsFor = (p: Product): readonly (readonly [OptionGroup, typeof drinkOptions.milk])[] =>
  p.customization === "full" ? [["beans", drinkOptions.beans], ["milk", drinkOptions.milk], ["syrup", drinkOptions.syrup]]
    : p.customization === "milk-only" ? [["milk", drinkOptions.milk]] : [];

const tones = ["yellow", "apricot", "pink", "lavender", "blue", "green", "grey", "red"] as const;
/** Tile colour by position, so neighbours differ in 2 and 3 columns. */
export const tileTone = (i: number) => tones[i % tones.length];
/** Steady colour for a product tile, so neighbours in the menu differ. */
export const toneOf = (p: Product) => tones[menu.indexOf(p) % tones.length];
