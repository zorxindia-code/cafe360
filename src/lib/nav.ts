"use client";
import { gsap, ScrollTrigger } from "./gsap";

/**
 * The top bar's state, decided in this one place. BrandBar shows it; HeroDock reports the landing
 * screen. Scrolling down folds the bar into its last zero, scrolling up opens it out again.
 *
 *   hero             landing screen at rest: the big logo, no bar
 *   hero-transition  the big logo on its way into the bar
 *   expanded         the whole bar: section name, wordmark, background
 *   collapsed        only the zero with its menu lines, while scrolling down
 *   footer           only the zero, whichever way the page moves (the footer shows the logo itself)
 *   menu-open        the whole bar; nothing changes until the menu closes
 *
 * The bar's data-nav attribute carries the state, for the styles and for tests.
 */
export type NavState = "hero" | "hero-transition" | "expanded" | "collapsed" | "footer" | "menu-open";

const STEP = 16; // px of steady movement one way before a change of direction counts
const FOOT_BAND = 24; // px either side of the footer's line, so it does not flicker

let bar: HTMLElement | null = null;
let tl: gsap.core.Timeline | null = null;
let state: NavState | "" = "";
let folded = false; // where the timeline is heading
let menu = false;
let hero: { p: number; end: number } | null = null; // the landing screen: handover progress, and where it ends
let dir = 0, acc = 0, lastY = 0, max = Infinity;
let inFooter = false;
let foot = { top: Infinity, h: 0 }; // in page coordinates

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const scrollY = () => Math.max(0, Math.min(window.scrollY, max)); // ignore rubber-band overscroll

const decide = (y: number): NavState => {
  if (menu) return "menu-open";
  if (hero) {
    if (hero.p <= 0) return "hero";
    if (hero.p < 1) return "hero-transition";
    if (y < hero.end) return "expanded"; // the landing screen is still under the bar
  } else if (bar && y < bar.offsetHeight) return "expanded"; // the top of any other page
  if (inFooter) return "footer";
  return dir > 0 ? "collapsed" : "expanded";
};

const show = (next: NavState) => {
  if (!bar || !tl) return;
  if (next !== state) { state = next; bar.dataset.nav = next; }
  if (next === "hero" || next === "hero-transition") {
    // The bar is not on screen yet: have it whole for the moment the landing logo arrives
    if (folded || tl.progress() > 0) { folded = false; tl.pause(0); }
    return;
  }
  const fold = next === "collapsed" || next === "footer";
  if (fold === folded) return;
  folded = fold;
  // One timeline, played or reversed from wherever it is: a change of mind mid-way turns it round
  if (fold) tl.play(); else tl.reverse();
};

const update = () => {
  if (!bar) return;
  const y = scrollY();
  const d = y - lastY;
  lastY = y;
  if (d && !menu) {
    if (Math.sign(d) !== Math.sign(acc)) acc = 0;
    acc += d;
    if (Math.abs(acc) >= STEP) dir = Math.sign(acc);
  }
  // The footer counts once a quarter of it (or of the screen, if it is taller) is in view
  const seen = y + window.innerHeight - foot.top;
  const need = Math.min(foot.h, window.innerHeight) * 0.25;
  inFooter = foot.h > 0 && (inFooter ? seen > need - FOOT_BAND : seen >= need);
  show(decide(y));
};

/**
 * Folding: the name leaves upward through its window, CAFE36 slides right and disappears at the
 * zero's left edge, the background fades. The zero itself never moves. With reduced motion,
 * the same parts only fade.
 */
const build = (b: HTMLElement) => {
  const title = b.querySelector(".brand-title-reveal"), word = b.querySelector(".brand-word img");
  const back = b.querySelector(".brand-back"), link = b.querySelector(".brand-logo");
  const t = gsap.timeline({ paused: true });
  if (still()) t.to([title, word, back], { opacity: 0, duration: 0.2, ease: "none" }, 0);
  else {
    t.to(title, { yPercent: -100, duration: 0.28, ease: "power2.in" }, 0)
      .to(word, { xPercent: (1457 / 1658) * 100, duration: 0.38, ease: "power3.inOut" }, 0)
      .to(back, { opacity: 0, duration: 0.24, ease: "power1.inOut" }, 0.14);
  }
  // Folded away: out of reach and out of the tab order. autoAlpha hands visibility back as
  // "inherit" when unfolding, so the bar still hides it on the landing screen.
  return t.set(link, { autoAlpha: 0 });
};

export function attachNav(el: HTMLElement) {
  bar = el;
  state = "";
  tl = build(el);
  folded = false;
  lastY = scrollY();
  const measure = () => {
    const f = document.querySelector<HTMLElement>("footer.footer");
    foot = f ? { top: f.getBoundingClientRect().top + window.scrollY, h: f.offsetHeight } : { top: Infinity, h: 0 };
    max = ScrollTrigger.maxScroll(window);
    update();
  };
  const watch = ScrollTrigger.create({ start: 0, end: "max", onUpdate: update });
  ScrollTrigger.addEventListener("refresh", measure);
  measure();
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const rebuild = () => {
    if (!tl || !bar) return;
    tl.progress(0).kill();
    tl = build(bar);
    tl.progress(folded ? 1 : 0);
  };
  motion.addEventListener("change", rebuild);
  return () => {
    watch.kill();
    ScrollTrigger.removeEventListener("refresh", measure);
    motion.removeEventListener("change", rebuild);
    tl?.progress(0).kill();
    tl = null;
    bar = null;
  };
}

/** The menu opened or closed. Closing puts the bar back as the scroll position calls for. */
export function setNavMenu(open: boolean) {
  menu = open;
  lastY = scrollY();
  if (bar) show(decide(lastY));
}

/** From HeroDock: the handover's progress and where the landing screen stops; null on other pages. */
export function setHero(next: { p: number; end: number } | null) {
  hero = next;
  if (bar) show(decide(scrollY()));
}

/** A new page starts with no direction: the bar opens. */
export function resetNav() {
  dir = 0; acc = 0;
  lastY = scrollY();
  if (bar) show(decide(lastY));
}
