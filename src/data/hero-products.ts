/** Kept free of the menu data, so the homepage's scripts do not carry the whole menu. The dishes'
 * names come from the menu on the server (see Hero.tsx). */
export type HeroProduct = {
  id: string;
  image: string;
  imageSmall: string;
  /** 800px wide: phones at 2x, tablets */
  imageMedium: string;
  shadow: string;
  /** Pixel size of the picture: square, the plate filling it edge to edge. */
  width: number;
  height: number;
  /** Size relative to the food plates (1). The coffee's saucer is smaller, as it is at the table. */
  scale: number;
  /** Optional nudge, as a fraction of the plate size. */
  offset?: { x?: number; y?: number };
  alt: string;
};

type Entry = Omit<HeroProduct, "image" | "imageSmall" | "imageMedium" | "shadow"> & { file: string };

const entries: Entry[] = [
  // Coffee first: the dish the landing page opens on, after the intro. Its cup and saucer are drawn at
  // about three quarters of a food plate (scripts/make-hero-coffee.mjs)
  { id: "cappuccino", file: "cappuccino", width: 1080, height: 1080, scale: 0.76, alt: "Cappuccino with latte art in a black cup on a round black saucer, seen from above" },
  { id: "avacado-toast-with-poached-eggs", file: "avacado-toast-poached-eggs", width: 1080, height: 1080, scale: 1, alt: "Avocado toast with poached eggs, salad and sliced avocado on a round black plate" },
  { id: "nutella-pancake", file: "pancake-nutella", width: 1080, height: 1080, scale: 1, alt: "Nutella pancakes with blackberries and blueberries on a round black plate" },
  { id: "pistachio-pancake", file: "pancake-pistachio", width: 1080, height: 1080, scale: 1, alt: "Pistachio pancakes with sliced kiwi and berries on a round black plate" },
  { id: "avacado-toast-with-salmon", file: "avacado-toast-salmon", width: 1080, height: 1080, scale: 1, alt: "Avocado toast with salmon, salad and tomatoes on a round black plate" },
  { id: "french-toast", file: "pancake-french-toast", width: 1080, height: 1080, scale: 1, alt: "French toast with banana, cream and berries on a round black plate" },
  { id: "berries-pancake", file: "pancake-berries", width: 1080, height: 1080, scale: 1, alt: "Pancakes with strawberries, blueberries and raspberries on a round black plate" },
];

export const heroProducts: HeroProduct[] = entries.map(({ file, ...entry }) => {
  return {
    ...entry,
    // Each dish, seen from straight above, on the round black plate of WHAT'S YOUR MOOD (the coffee
    // on its saucer)
    // (the beige-plate originals: source-assets)
    image: `/images/hero/${file}-round.webp`,
    imageSmall: `/images/hero/${file}-round-640.webp`,
    imageMedium: `/images/hero/${file}-round-800.webp`,
    // one soft shadow on the ground, shared by every plate
    shadow: "/images/hero/plate-round-shadow.webp",
  };
});

/**
 * The plates' srcset and sizes, shared by the carousel and the page's preload hints so the browser
 * fetches each picture once. The plate is at most 86% of the width on phones and tablets, and at
 * most 46% on wider screens (carousel-config).
 */
export const heroSrcSet = (p: HeroProduct) => `${p.imageSmall} 640w, ${p.imageMedium} 800w, ${p.image} ${p.width}w`;
export const heroSizes = "(max-width: 1199px) 86vw, 46vw";
