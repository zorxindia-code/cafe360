/**
 * The home page's WHAT'S YOUR MOOD section: each mood and the one CAFE360 product its plate carries
 * (by id, src/data/products.ts). The pictures are the menu's own photos, freed from their plates and
 * backgrounds for the black plate (public/images/moods). `fit` is how much of the plate's width the
 * picture's longer side takes.
 */
export type Mood = { id: string; label: string; product: string; image: string; width: number; height: number; fit: number };
export const moods: Mood[] = [
  { id: "brew", label: "Brew Mood", product: "flat-white", image: "/images/moods/brew-flat-white.webp", width: 572, height: 572, fit: 0.66 },
  { id: "brunch", label: "Brunch Mood", product: "avacado-toast-with-salmon", image: "/images/moods/brunch-avocado-toast-salmon.webp", width: 632, height: 680, fit: 0.7 },
  { id: "sugar", label: "Sugar Mood", product: "nutella-pancake", image: "/images/moods/sugar-nutella-pancake.webp", width: 506, height: 483, fit: 0.72 },
  { id: "snack", label: "Snack Mood", product: "chickado", image: "/images/moods/snack-chickado.webp", width: 900, height: 358, fit: 0.78 },
];

/** The plate every mood is served on (public/images/moods/plate.webp, the supplied artwork). */
export const plate = { src: "/images/moods/plate.webp", width: 1209, height: 1209 };
