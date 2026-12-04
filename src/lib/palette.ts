/** Background sequence, independent of the dishes. One carousel step moves one colour on. */
export const palette = [
  { name: "Pure White", hex: "#FFFFFF" },
  { name: "Classic Grey", hex: "#E2E0DC" },
  { name: "Butter Yellow", hex: "#F2DFA0" },
  { name: "Soft Apricot", hex: "#EDC5A3" },
  { name: "Classic Red", hex: "#DEA09A" },
  { name: "Vintage Pink", hex: "#E9BCD0" },
  { name: "Soft Lavender", hex: "#CEC5E0" },
  { name: "Powder Blue", hex: "#B9CDDF" },
  { name: "Sage Green", hex: "#C5D4B5" },
] as const;

export type PaletteName = (typeof palette)[number]["name"];
/** The CSS variable each colour is published as (app/layout.tsx): "Butter Yellow" is --c-yellow. */
export const paletteVar = (name: PaletteName) => `--c-${name.split(" ")[1].toLowerCase()}`;

type Lch = { l: number; c: number; h: number };

const toLch = (hex: string): Lch => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const L = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const M = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const S = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * L - 2.428592205 * M + 0.4505937099 * S;
  const bb = 0.0259040371 * L + 0.7827717662 * M - 0.808675766 * S;
  return { l: 0.2104542553 * L + 0.793617785 * M - 0.0040720468 * S, c: Math.hypot(a, bb), h: Math.atan2(bb, a) };
};

const toRgb = ({ l, c, h }: Lch) => {
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const out = [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ].map((v) => {
    const s = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
    return Math.round(Math.min(1, Math.max(0, s)) * 255);
  });
  return `rgb(${out.join(", ")})`;
};

const stops = palette.map((p) => toLch(p.hex));
const N = stops.length;
const NEUTRAL = 0.002; // below this (white) a colour has no hue of its own

/**
 * Background at any wheel position. Blends in a perceptual colour space (OKLab/OKLCH),
 * so lightness moves evenly and midpoints stay soft without turning muddy.
 */
export const backgroundAt = (turn: number) => {
  const base = Math.floor(turn);
  const t = turn - base;
  const a = stops[((base % N) + N) % N];
  const b = stops[(((base + 1) % N) + N) % N];
  const ha = a.c < NEUTRAL ? b.h : a.h;
  const hb = b.c < NEUTRAL ? a.h : b.h;
  const dh = Math.atan2(Math.sin(hb - ha), Math.cos(hb - ha));
  const c = a.c + (b.c - a.c) * t;
  const h = ha + dh * t;
  // Halfway between the hue path (clean but can add a new colour, e.g. teal between blue
  // and green) and the straight path (calm but can turn grey).
  const straightA = a.c * Math.cos(ha) * (1 - t) + b.c * Math.cos(hb) * t;
  const straightB = a.c * Math.sin(ha) * (1 - t) + b.c * Math.sin(hb) * t;
  const x = (c * Math.cos(h) + straightA) / 2;
  const y = (c * Math.sin(h) + straightB) / 2;
  return toRgb({ l: a.l + (b.l - a.l) * t, c: Math.hypot(x, y), h: Math.atan2(y, x) });
};
