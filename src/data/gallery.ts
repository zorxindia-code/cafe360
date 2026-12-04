/** Own photos only, with no old branding in frame. "Café" images are stills from the original film. */
export type GalleryItem = { id: string; kind: "Food" | "Drinks" | "Café"; alt: string; w: number; h: number; smallW: number };
export const gallery: GalleryItem[] = [
  { id: "pancake-french-toast", kind: "Food", alt: "French toast with banana, cream and berries", w: 1400, h: 1008, smallW: 640 },
  { id: "close-matcha", kind: "Drinks", alt: "Matcha latte art, close up", w: 558, h: 310, smallW: 558 },
  { id: "close-acai", kind: "Food", alt: "Acai bowl, close up", w: 648, h: 648, smallW: 640 },
  { id: "close-slaw", kind: "Food", alt: "Shredded beetroot and carrot salad, close up", w: 696, h: 464, smallW: 640 },
  { id: "st-lights", kind: "Café", alt: "Pendant lamps and tall windows inside the café", w: 976, h: 302, smallW: 640 },
  { id: "close-mystic", kind: "Food", alt: "Mystic Matcha bowl with avocado and blackberries, close up", w: 666, h: 666, smallW: 640 },
  { id: "close-flatwhite", kind: "Drinks", alt: "Flat white latte art, close up", w: 558, h: 279, smallW: 558 },
  { id: "close-iced-matcha", kind: "Drinks", alt: "Iced matcha latte, close up", w: 404, h: 336, smallW: 404 },
  { id: "pastry-chocolate-muffin", kind: "Food", alt: "Chocolate muffin on a white plate", w: 1400, h: 933, smallW: 640 },
  { id: "close-green", kind: "Food", alt: "Green Dream bowl with almonds and berries, close up", w: 588, h: 735, smallW: 588 },
  { id: "pancake-pistachio", kind: "Food", alt: "Pistachio pancakes with kiwi and berries", w: 1400, h: 1008, smallW: 640 },
  { id: "close-watermelon", kind: "Drinks", alt: "Watermelon juice with ice, close up", w: 333, h: 277, smallW: 333 },
  { id: "st-muffins", kind: "Café", alt: "Muffins in the café display", w: 848, h: 269, smallW: 640 },
  { id: "close-berries", kind: "Food", alt: "Triple berry salad with feta and spinach, close up", w: 738, h: 461, smallW: 640 },
  { id: "pancake-nutella", kind: "Food", alt: "Nutella pancakes with berries", w: 1400, h: 1008, smallW: 640 },
  { id: "close-piccolo", kind: "Drinks", alt: "Piccolo latte art, close up", w: 513, h: 256, smallW: 513 },
  { id: "bowl-tropical-glow-new", kind: "Food", alt: "Tropical Glow bowl with fruit and avocado", w: 1400, h: 1400, smallW: 640 },
  { id: "close-detox", kind: "Food", alt: "Fruit bowl with pomegranate and banana, close up", w: 714, h: 595, smallW: 640 },
  { id: "avacado-toast-salmon-f1", kind: "Food", alt: "Avocado toast with salmon and salad on a round board", w: 1400, h: 1008, smallW: 640 },
  { id: "protein-bar-nutty-date-delight-ball", kind: "Food", alt: "Three nutty date balls on a white plate", w: 1400, h: 933, smallW: 640 },
  { id: "close-tabbouleh", kind: "Food", alt: "Tabbouleh, close up", w: 696, h: 464, smallW: 640 },
  { id: "close-mocha", kind: "Drinks", alt: "Mocha frappe, close up", w: 340, h: 261, smallW: 340 },
  { id: "pancake-berries", kind: "Food", alt: "Pancakes with strawberries and mixed berries", w: 1400, h: 1008, smallW: 640 },
  { id: "pastry-brownies", kind: "Food", alt: "Brownie on a white plate", w: 1400, h: 933, smallW: 640 },
  { id: "close-feta", kind: "Food", alt: "Watermelon and feta bowl, close up", w: 720, h: 600, smallW: 640 },
  { id: "close-chicken", kind: "Food", alt: "Chicken Caesar salad with sliced avocado, close up", w: 678, h: 484, smallW: 640 },
  { id: "pastry-blueberry-muffin", kind: "Food", alt: "Blueberry muffin on a white plate", w: 1400, h: 933, smallW: 640 },
  { id: "close-mojito", kind: "Drinks", alt: "Blueberry mojito, close up", w: 283, h: 235, smallW: 283 },
  { id: "avacado-toast-poached-eggs-f2", kind: "Food", alt: "Avocado toast with poached eggs on a round board", w: 1400, h: 1008, smallW: 640 },
  { id: "bowl-blue-crash-new", kind: "Food", alt: "Blue Crash bowl with fruit and granola", w: 1400, h: 1400, smallW: 640 },
];
export const galleryKinds = ["Food", "Drinks", "Café"] as const;
export const galleryById = (id: string) => {
  const g = gallery.find((x) => x.id === id);
  if (!g) throw new Error(`Unknown gallery image: ${id}`);
  return g;
};
export const gallerySrc = (g: GalleryItem) => `/images/gallery/${g.id}.webp`;
