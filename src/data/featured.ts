/** Products picked for the home page, by product id. */
export const featuredIds = ["acai-bowl", "berries-pancake", "chickado", "flat-white", "detox-me-later-glow-bowl", "blueberry-mojito", "pistachio-pancake", "watermelon-feta"];

export type Mood = { id: string; label: string; tone: string; category: string; products: string[] };
export const moods: Mood[] = [
  { id: "breakfast", label: "Breakfast Mood", tone: "yellow", category: "fresh-start", products: ["acai-bowl", "avacado-toast-with-poached-eggs", "tropical-glow-bowl", "blue-crash-bowl"] },
  { id: "coffee", label: "Coffee Mood", tone: "apricot", category: "hot-beverages", products: ["flat-white", "piccolo", "mochaccino", "hot-matcha-latte"] },
  { id: "sweet", label: "Something Sweet", tone: "pink", category: "fresh-start", products: ["nutella-pancake", "berries-pancake", "pistachio-pancake", "french-toast"] },
  { id: "savoury", label: "Something Savoury", tone: "green", category: "sandwiches", products: ["chickado", "halloumi-avocado", "smoked-turkey", "smoked-salmon"] },
];
