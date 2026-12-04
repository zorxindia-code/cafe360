/** All carousel timing and geometry. Needs at least 5 products. */
export const carouselConfig = {
  hold: 3,
  duration: 1.25,
  ease: "power3.inOut",
  snapDuration: 0.7,
  snapEase: "power3.out",
  /** Angle between neighbouring plates on the wheel, in degrees. */
  stepAngle: 30,
  /** Plate tilt per step, in degrees. */
  tilt: 9,
  /** Plates further than this many steps away are hidden. */
  visibleSteps: 2.3,
  /** How far a drag may run ahead, in steps. */
  maxQueue: 2,
};

/** Values are fractions of the hero size unless noted. */
export type Layout = {
  /** How far the plate covers the logo, as a share of logo height. Above about 0.2 the E reads as an F. */
  overlap: number;
  maxWidth: number;
  /** Where the bottom of the centre plate may reach. */
  bottom: number;
  sideX: number;
  sideY: number;
  sideScale: number;
  /** Share of spare height placed above the centre plate. */
  spare: number;
};

export const layouts: Record<"wide" | "mid" | "tall" | "phone", Layout> = {
  wide: { overlap: 0.13, maxWidth: 0.5, bottom: 1.04, sideX: 0.46, sideY: 0.83, sideScale: 0.62, spare: 0.1 },
  mid: { overlap: 0.13, maxWidth: 0.64, bottom: 1.02, sideX: 0.52, sideY: 0.83, sideScale: 0.6, spare: 0.1 },
  tall: { overlap: 0.13, maxWidth: 0.8, bottom: 1.01, sideX: 0.49, sideY: 0.8, sideScale: 0.8, spare: 0 },
  phone: { overlap: 0.13, maxWidth: 1.1, bottom: 0.98, sideX: 0.52, sideY: 0.78, sideScale: 0.85, spare: 0 },
};

export const pickLayout = (w: number, h: number): Layout =>
  w / h > 1.5 ? layouts.wide : w / h > 0.85 ? layouts.mid : w < 600 ? layouts.phone : layouts.tall;

/** Phones and tablets (below 1200px wide): one plate at rest. Fractions of the hero unless noted. */
export type Compact = {
  /** How far the plate may rise over the logo, as a share of logo height. */
  overlap: number;
  /** Plate width limit, as a share of the space beside or under the logo. */
  maxWidth: number;
  /** Space kept above the controls, as a share of hero height. */
  gap: number;
  sideScale: number;
  /** How far below the centre plate a neighbour travels, as a share of hero height. */
  drop: number;
  /** Share of a neighbour's width left showing at the screen edge. 0 hides it. */
  peek: number;
};

export const compact: Record<"stack" | "side", Compact> = {
  stack: { overlap: 0, maxWidth: 0.92, gap: 0.01, sideScale: 0.7, drop: 0.12, peek: 0 },
  side: { overlap: 0, maxWidth: 0.88, gap: 0.01, sideScale: 0.7, drop: 0.12, peek: 0 },
};
