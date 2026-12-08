/**
 * The home page's WHAT'S YOUR MOOD section: each mood and the one CAFE360 product its plate carries
 * (by id, src/data/products.ts). The pictures are the menu's own photos, freed from their plates and
 * backgrounds for the black plate (public/images/moods). `fit` is how much of the plate's width the
 * picture's longer side takes.
 */
export type Mood = { id: string; label: string; product: string; image: string; width: number; height: number; fit: number; small: string; smallW: number };
export const moods: Mood[] = [
  { id: "brew", label: "Brew Mood", product: "flat-white", image: "/images/moods/brew-flat-white.webp", width: 572, height: 572, fit: 0.66, small: "/images/moods/brew-flat-white-280.webp", smallW: 280 },
  { id: "brunch", label: "Brunch Mood", product: "avacado-toast-with-salmon", image: "/images/moods/brunch-avocado-toast-salmon.webp", width: 632, height: 680, fit: 0.7, small: "/images/moods/brunch-avocado-toast-salmon-300.webp", smallW: 300 },
  { id: "sugar", label: "Sugar Mood", product: "nutella-pancake", image: "/images/moods/sugar-nutella-pancake.webp", width: 506, height: 483, fit: 0.72, small: "/images/moods/sugar-nutella-pancake-300.webp", smallW: 300 },
  { id: "snack", label: "Snack Mood", product: "chickado", image: "/images/moods/snack-chickado.webp", width: 900, height: 358, fit: 0.78, small: "/images/moods/snack-chickado-400.webp", smallW: 400 },
];

/** The plate every mood is served on (public/images/moods/plate.webp, the supplied artwork). */
export const plate = {
  src: "/images/moods/plate.webp", width: 1209, height: 1209,
  srcSet: "/images/moods/plate-400.webp 400w, /images/moods/plate-720.webp 720w, /images/moods/plate.webp 1209w",
};
/** The plate's drawn width (--d in site.css), and the food's: at most 0.78 of it */
export const plateSizes = "(max-aspect-ratio: 1/1) 47vw, (max-width: 760px) 24vw, min(24vw, 40vh)";
export const foodSizes = "(max-aspect-ratio: 1/1) 37vw, (max-width: 760px) 19vw, min(19vw, 32vh)";
