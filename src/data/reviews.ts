export type Review = { quote: string; author: string; source: string; date: string; verified: boolean };
/** No verified reviews exist yet. The section stays hidden until one is added here. */
export const reviews: Review[] = [];
