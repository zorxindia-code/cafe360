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

/**
 * Wide screens (1200px and up): the logo across the top, one large round plate centred under it,
 * its foot running off the bottom of the screen, and a smaller plate on each side, cut by the
 * screen edges at the bottom corners. Values are fractions of the hero size unless noted.
 */
export type Layout = {
  /** Space between the logo and the centre plate, as a share of logo height. */
  gap: number;
  /** Largest plate diameter, as a share of hero width. */
  maxWidth: number;
  /** Share of the centre plate's diameter that stays on screen (the rest runs off the bottom). */
  show: number;
  /** Where the side plates' centres sit: across, from the middle, and down. */
  sideX: number;
  sideY: number;
  sideScale: number;
};

export const layouts: Record<"wide" | "mid" | "tall", Layout> = {
  wide: { gap: 0.12, maxWidth: 0.46, show: 0.9, sideX: 0.5, sideY: 0.99, sideScale: 0.5 },
  mid: { gap: 0.12, maxWidth: 0.56, show: 0.92, sideX: 0.5, sideY: 0.99, sideScale: 0.5 },
  tall: { gap: 0.12, maxWidth: 0.72, show: 0.94, sideX: 0.5, sideY: 0.99, sideScale: 0.5 },
};

export const pickLayout = (w: number, h: number): Layout =>
  w / h > 1.5 ? layouts.wide : w / h > 0.85 ? layouts.mid : layouts.tall;

/**
 * Phones and tablets (below 1200px wide). Portrait (stack): the logo in two rows, the round plate
 * under it, and the side plates peeking in at the bottom corners. Landscape (side): the logo on the
 * left, the plate beside it, neighbours waiting just past the edges. Fractions of the hero unless noted.
 */
export type Compact = {
  /** Space between the logo and the plate, as a share of logo height (stack). */
  gap: number;
  /** Plate width limit, as a share of the space beside or under the logo. */
  maxWidth: number;
  /** Space kept below the plate, as a share of hero height. */
  floor: number;
  /** Share of spare height placed above the plate (stack). */
  spare: number;
  sideScale: number;
  /** Where the side plates' centres sit (stack), as in Layout. 0 keeps them off screen. */
  sideX: number;
  sideY: number;
  /** How far below the plate a neighbour travels on its way off screen (side). */
  drop: number;
};

export const compact: Record<"stack" | "side", Compact> = {
  stack: { gap: 0.06, maxWidth: 0.86, floor: 0.04, spare: 0.3, sideScale: 0.5, sideX: 0.5, sideY: 0.985, drop: 0 },
  side: { gap: 0, maxWidth: 0.88, floor: 0.05, spare: 0, sideScale: 0.7, sideX: 0, sideY: 0, drop: 0.12 },
};
