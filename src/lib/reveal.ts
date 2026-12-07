/**
 * How the landing page should enter once the loader lifts.
 * "intro": the loader's plate has handed over to the centre dish; the page is at rest underneath.
 * "rest":  the loader lifted before the app arrived; the page is already drawn at rest (by CSS).
 * "plain": the ordinary entrance.
 *
 * The loader itself is an inline script (lib/loader-script.ts) that runs before the app does; this
 * module only listens to it, through window.__c360.
 */
export type Entrance = "intro" | "rest" | "plain";

type Driver = {
  s: "loading" | "shown" | "done";
  e: Entrance;
  ready: boolean;
  on: (f: (d: Driver) => void) => void;
  app: () => void;
};
const driver = typeof window === "undefined" ? undefined : (window as unknown as { __c360?: Driver }).__c360;

let open: (e: Entrance) => void = () => {};
/** Settles when the page is uncovered, with how the landing page should enter. */
export const revealed = new Promise<Entrance>((r) => { open = r; });

let finished: () => void = () => {};
/** Settles when the loader has fully gone; the carousel waits for it before turning. */
export const introFinished = new Promise<void>((r) => { finished = r; });

let placed: () => void = () => {};
/** Settles once the carousel has placed its plates. */
export const heroPlaced = new Promise<void>((r) => { placed = r; });
/** The carousel has hydrated and placed its plates: the loader may now hand the entrance to it. */
export const placeHero = () => {
  placed();
  if (driver) driver.ready = true;
  driver?.app();
};

/** The page's own content is in place (for pages the loader waits on, such as a filtered menu). */
export const appReady = () => driver?.app();

if (typeof window !== "undefined") {
  if (driver) driver.on((d) => { if (d.s !== "loading") open(d.e); if (d.s === "done") finished(); });
  else { open("plain"); finished(); }
  // Never hold the page back, whatever happens to the loader
  setTimeout(() => { open("plain"); finished(); }, 12000);
}

/** The intro hands over once. Later visits to the homepage within the page use the ordinary entrance. */
let used = false;
export const entranceUsed = () => used;
export const claimEntrance = (e: Entrance): Entrance => { const r = used ? "plain" : e; used = true; return r; };
