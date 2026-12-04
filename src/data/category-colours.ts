import type { PaletteName } from "@/lib/palette";

/**
 * Each menu category's colour, chosen from the palette (lib/palette.ts, the only place colours are
 * defined). On the menu page a category's filter button fills with it, and its products' details use it.
 */
export const categoryColours: Record<string, PaletteName> = {
  "fresh-start": "Butter Yellow",
  "hot-beverages": "Soft Apricot",
  "ice-beverages": "Powder Blue",
  "protein-shakes-bars": "Sage Green",
  smoothies: "Vintage Pink",
  "fresh-juices": "Classic Red",
  "refreshing-drinks": "Soft Lavender",
  sandwiches: "Classic Grey",
};

/** The "All" button, and any category not listed above */
export const allColour: PaletteName = "Classic Grey";

export const colourOf = (slug: string): PaletteName => categoryColours[slug] ?? allColour;
