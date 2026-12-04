"use client";
import { useEffect } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { logo, logoParts } from "@/lib/brand";
import { heroPlaced } from "@/lib/reveal";
import { showTitle } from "@/lib/title";
import { setHero } from "@/lib/nav";
import { homeSections } from "@/data/sections";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const out = (t: number) => 1 - (1 - t) * (1 - t); // fast, then settles
const wave = (t: number) => (1 - Math.cos(Math.PI * t)) / 2; // gentle at both ends

/**
 * Scroll-linked handover from the landing logo to the top bar (BrandBar).
 * It lives inside the landing screen so that it only starts once that part of the page
 * has hydrated: it writes styles onto the logo and links, which React must not find early.
 */
export default function HeroDock() {
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>(".hero");
    const b = document.querySelector<HTMLElement>(".brand");
    if (!hero || !b) return;
    let docked = false;
    const show = (on: boolean) => {
      docked = on;
      b.toggleAttribute("data-dock", on);
      b.inert = !on && b.dataset.open === undefined;
    };
    show(false);

    const mark = hero.querySelector<HTMLElement>(".hero-logo")!;
    const nav = hero.querySelector<HTMLElement>(".nav")!;
    const target = b.querySelector<HTMLElement>(".brand-mark")!;
    const tint = b.querySelector<HTMLElement>(".brand-tint")!;
    const floor = b.querySelector<HTMLElement>(".brand-floor")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    type Box = { x: number; y: number; w: number };
    type Piece = { el: HTMLElement; kind: "line" | "cafe" | "num"; fill?: HTMLElement; lines: HTMLElement[]; from: Box; to: Box };
    let pieces: Piece[] = [];
    let span = 1; // scroll distance of the handover, in px
    let side = false;
    let landing = 0; // scroll position where the landing screen has gone from under the bar

    const inner = mark.querySelector<HTMLElement>(".hero-logo-inner")!;
    const measure = () => {
      pieces.forEach((p) => (p.el.style.transform = ""));
      // Measure where the logo rests, even if its entrance slide is still running
      const entrance = inner.style.transform;
      inner.style.transform = "none";
      const y = window.scrollY;
      const t = target.getBoundingClientRect(); // fixed, so the same at any scroll
      const k = t.width / logo.width;
      pieces = [...mark.querySelectorAll<HTMLElement>(".logo-line, .logo-cafe, .logo-360")]
        .filter((el) => el.getClientRects().length > 0)
        .map((el) => {
          const r = el.getBoundingClientRect();
          const kind = el.classList.contains("logo-cafe") ? "cafe" : el.classList.contains("logo-360") ? "num" : "line";
          const [a, z] = kind === "cafe" ? logoParts.cafe : kind === "num" ? logoParts.num : [0, logo.width];
          const zero = el.querySelector<HTMLElement>(".zero");
          return {
            el, kind, fill: zero?.querySelector<HTMLElement>(".zero-fill") ?? undefined, lines: zero ? [...zero.querySelectorAll<HTMLElement>(".zero-line")] : [],
            from: { x: r.left, y: r.top + y, w: r.width },
            to: { x: t.left + a * k, y: t.top, w: (z - a) * k },
          };
        });
      inner.style.transform = entrance;
      // Where the plate sits beside the logo (landscape tablets and phones) the bar stays
      // see-through over the landing screen, so it can never cut into the food.
      side = getComputedStyle(hero).getPropertyValue("--mode").trim() === "side";
      b.toggleAttribute("data-clear", side);
      // Otherwise finish just as the food reaches the bottom of the bar, so the bar never covers
      // a plate that was in view a moment before. The carousel reports where its centre plate starts.
      const plateTop = Number(hero.dataset.plateTop);
      const m = mark.getBoundingClientRect();
      const top = Number.isFinite(plateTop) && plateTop > 0 ? plateTop : m.bottom + y;
      span = reduced.matches ? m.bottom + y : side ? 0.45 * window.innerHeight : Math.max(80, top - b.offsetHeight);
      landing = Math.max(span, hero.offsetHeight - b.offsetHeight);
    };

    const apply = (p: number) => {
      const y = window.scrollY;
      if (!reduced.matches) {
        for (const s of pieces) {
          // One line (desktop) eases into the bar. Two rows: CAFE settles first, while 360 shrinks
          // and slides out to the right, then rises beside it, so the rows never cross.
          const t = s.kind === "line" ? out(p) : out(clamp(p / 0.7));
          const rise = s.kind === "num" ? wave(p) : t;
          const scale = lerp(s.from.w, s.to.w, t) / s.from.w;
          const x = lerp(s.from.x, s.to.x, t) - s.from.x;
          const top = lerp(s.from.y, s.to.y, rise) - (s.from.y - y);
          s.el.style.transform = p > 0 ? `translate3d(${x.toFixed(2)}px,${top.toFixed(2)}px,0) scale(${scale.toFixed(5)})` : "";
          // The zero closes, then the three lines draw in, in the last stretch
          const z = clamp((p - 0.76) / 0.24);
          if (s.fill) s.fill.style.transform = `scaleY(${clamp(z / 0.45).toFixed(3)})`;
          s.lines.forEach((l, i) => (l.style.transform = `scaleX(${clamp((z - 0.3 - i * 0.14) / 0.42).toFixed(3)})`));
        }
        mark.style.overflow = p > 0 ? "visible" : "";
        // Beside the plate (landscape), the logo crosses the food on its way to the top right:
        // it travels in front of it. It never overlaps the plate at rest, so nothing jumps.
        mark.style.zIndex = side && p > 0 ? "3" : "";
      }
      nav.style.setProperty("--fade", clamp(1 - p / 0.3).toFixed(3));
      nav.toggleAttribute("data-gone", p > 0.3);
      const on = p >= 1;
      if (on !== docked) { show(on); hero.classList.toggle("is-docked", on && !reduced.matches); }
      paint(y);
      setHero({ p, end: landing }); // lib/nav keeps the bar whole until the landing screen is behind
    };

    // Above the landing screen's bottom edge the bar shows the landing colour (or nothing, see
    // data-clear); below it, white. So the edge passes under the bar as if the bar were not there.
    const paint = (y: number) => {
      const h = b.offsetHeight;
      const edge = Math.min(h, Math.max(0, hero.offsetHeight - y)); // the edge, inside the bar
      tint.style.transform = `translateY(${edge - h}px)`;
      tint.style.setProperty("--gy", `${-y - (edge - h)}px`);
      floor.style.transform = `translateY(${edge}px)`;
    };

    const st = ScrollTrigger.create({ start: 0, end: () => span, onUpdate: (s) => apply(s.progress), onRefresh: (s) => apply(s.progress) });
    const along = ScrollTrigger.create({ start: 0, end: () => hero.offsetHeight + b.offsetHeight, onUpdate: () => paint(window.scrollY) });
    // Which section the bar is over: the last one whose top has passed a line just below the bar.
    // Before the first one gets there (the landing screen, the strip of words) there is no name.
    // ScrollTrigger works the positions out after the pinned three-steps section (refreshPriority
    // -1), so the scroll that section holds still for counts as part of it. A band either side of
    // each boundary keeps the name from flickering when the visitor stops right on one.
    const sections = homeSections.flatMap((s) => {
      const el = document.querySelector<HTMLElement>(`main ${s.match}`);
      return el ? [{ title: s.title, el, at: ScrollTrigger.create({ trigger: el, start: () => `top ${b.offsetHeight + 24}px`, refreshPriority: -1 }) }] : [];
    });
    type Section = (typeof sections)[number];
    let present: Section[] = [];
    let active: Section | null = null; // null: no section yet
    let picked = false;
    let end = 0; // furthest the page scrolls
    const band = 16;
    // On a tall screen the last section can be too short to ever reach the bar: the end of the
    // page counts as reaching it (and any other section that close to the end gets its own step)
    const at = (k: number) => Math.min(present[k].at.start, end - band - 1 - (present.length - 1 - k) * (2 * band + 2));
    const pick = () => {
      const y = window.scrollY;
      let i = active ? present.indexOf(active) : -1;
      while (i + 1 < present.length && y >= at(i + 1) + band) i++;
      while (i >= 0 && y < at(i) - band) i--;
      const next = i >= 0 ? present[i] : null;
      if (picked && next === active) return;
      const dir = picked ? Math.sign((next ? sections.indexOf(next) : -1) - (active ? sections.indexOf(active) : -1)) : 0;
      active = next; picked = true;
      showTitle(next?.title ?? "", dir);
    };
    // Sections that are not shown at the moment (none tall) are passed over
    const recount = () => { present = sections.filter((s) => s.el.offsetHeight > 0); end = ScrollTrigger.maxScroll(window); pick(); };
    const watch = ScrollTrigger.create({ start: 0, end: "max", onUpdate: pick });
    ScrollTrigger.addEventListener("refresh", recount);

    ScrollTrigger.addEventListener("refreshInit", measure);
    measure();
    ScrollTrigger.refresh(); // its "refresh" event picks the first name, in place
    heroPlaced.then(() => ScrollTrigger.refresh());
    return () => {
      st.kill(); along.kill(); watch.kill(); sections.forEach((s) => s.at.kill());
      ScrollTrigger.removeEventListener("refresh", recount);
      mark.style.zIndex = "";
      setHero(null);
      ScrollTrigger.removeEventListener("refreshInit", measure);
      pieces.forEach((s) => { s.el.style.transform = ""; if (s.fill) s.fill.style.transform = ""; s.lines.forEach((l) => (l.style.transform = "")); });
      mark.style.overflow = "";
      nav.style.removeProperty("--fade"); nav.removeAttribute("data-gone");
      hero.classList.remove("is-docked");
      b.removeAttribute("data-clear");
      show(true); // leaving the home page: the bar stays
    };
  }, []);

  return null;
}
