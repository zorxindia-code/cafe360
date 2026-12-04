/**
 * How the landing page should enter once the loader lifts.
 * "intro": the loader's plate has just been handed over to the centre dish.
 * "plain": the ordinary entrance.
 */
export type Entrance = "intro" | "plain";

let open: (e: Entrance) => void = () => {};
export const revealed = new Promise<Entrance>((r) => { open = r; });
export const reveal = (e: Entrance = "plain") => open(e);

/** Settles once the carousel has placed its plates, so the loader can find the centre dish. */
let ready: () => void = () => {};
export const heroPlaced = new Promise<void>((r) => { ready = r; });
export const placeHero = () => ready();

/** The intro hands over once. Later visits to the homepage within the page use the ordinary entrance. */
let used = false;
export const claimEntrance = (e: Entrance): Entrance => { const r = used ? "plain" : e; used = true; return r; };

/** Settles when the intro has fully handed over; the carousel waits for it before turning. */
let finished: () => void = () => {};
export const introFinished = new Promise<void>((r) => { finished = r; });
export const finishIntro = () => finished();

// Never hold the page back, whatever happens to the loader
if (typeof window !== "undefined") setTimeout(() => { reveal("plain"); finishIntro(); }, 12000);
