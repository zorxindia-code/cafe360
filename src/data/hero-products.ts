import { products } from "./products";

export type HeroProduct = {
  id: string;
  name: string;
  image: string;
  imageSmall: string;
  shadow: string;
  /** Pixel size of the cutout, so the plate shape is never stretched. */
  width: number;
  height: number;
  /** Evens out how large the plates look, since camera angles differ. */
  scale: number;
  /** Optional nudge, as a fraction of the plate size. */
  offset?: { x?: number; y?: number };
  alt: string;
};

type Entry = Omit<HeroProduct, "name" | "image" | "imageSmall" | "shadow"> & { file: string };

const entries: Entry[] = [
  { id: "avacado-toast-with-poached-eggs", file: "avacado-toast-poached-eggs", width: 1085, height: 887, scale: 1, alt: "Avocado toast with poached eggs, salad and sliced avocado on a round plate" },
  { id: "nutella-pancake", file: "pancake-nutella", width: 907, height: 808, scale: 0.95, alt: "Nutella pancakes with blackberries and blueberries on a round plate" },
  { id: "pistachio-pancake", file: "pancake-pistachio", width: 1058, height: 799, scale: 1.08, alt: "Pistachio pancakes with sliced kiwi and berries on a round plate" },
  { id: "avacado-toast-with-salmon", file: "avacado-toast-salmon", width: 975, height: 908, scale: 0.93, alt: "Avocado toast with salmon, salad and tomatoes on a round plate" },
  { id: "french-toast", file: "pancake-french-toast", width: 983, height: 838, scale: 0.98, alt: "French toast with banana, cream and berries on a round plate" },
  { id: "berries-pancake", file: "pancake-berries", width: 1061, height: 790, scale: 1.08, alt: "Pancakes with strawberries, blueberries and raspberries on a round plate" },
];

export const heroProducts: HeroProduct[] = entries.map(({ file, ...entry }) => {
  const product = products.find((p) => p.id === entry.id);
  if (!product) throw new Error(`Unknown hero product: ${entry.id}`);
  return {
    ...entry,
    name: product.name,
    image: `/images/hero/${file}.webp`,
    imageSmall: `/images/hero/${file}-640.webp`,
    shadow: `/images/hero/${file}-shadow.webp`,
  };
});
