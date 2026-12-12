"use client";
import { gsap, useMotion } from "@/lib/gsap";

/** Where each tile's entrance sits on the one timeline (0 to 1): phones follow the tiles down the page. */
const AT = {
  wide: { well: 0, chef: 0.08, woman: 0.14, vibe: 0.1, video: 0.24, n360: 0.36, bowl: 0.42 },
  narrow: { well: 0, woman: 0.1, video: 0.16, chef: 0.3, vibe: 0.3, n360: 0.46, bowl: 0.6 },
};

/** The VIBE letters gathered: a 2 x 2 square around the tile's centre, as fractions of the tile. */
const GATHER = { x: 0.085, y: 0.11 };

/**
 * The bento grid's motion. The grid itself is rendered on the server (Bento.tsx); this only moves it.
 *
 * Entrance: one scrubbed timeline brings the seven tiles in as the section scrolls up and settles on
 * the exact resting frame once the grid reaches its viewing position (desktop: centred; phones: fully
 * in view). Among it, the same four VIBE letters travel from a square in the centre out to the corners.
 * Alongside it, each photo eases from scale 1 to 1.08 with a little parallax as its tile crosses the
 * viewport, through the separate CSS `scale` / `translate` properties (driven by --p), so the entrance
 * and this travel never fight over the same transform.
 *
 * 360: once the grid has settled, as the page scrolls on, its zero turns from work to pet to diet to community friendly. Each new
 * detail is uncovered from the top while the one before is cut away along the same line, so at any
 * height only one detail shows. With reduced motion the details swap at once instead.
 */
export default function BentoMotion({ children, ...props }: React.ComponentProps<"section">) {
  const ref = useMotion<HTMLElement>((root, { wide, reduced }) => {
    const q = (s: string) => root.querySelector<HTMLElement>(s)!;

    // 360's zero, scrubbed by the tile's own passage: hold, change, hold, change, hold
    const layers = [...root.querySelectorAll<HTMLElement>(".b360-layer")];
    const last = layers.length - 1;
    const zero = { p: 0 };
    const renderZero = () => {
      const p = reduced ? Math.round(zero.p) : zero.p;
      const s = Math.floor(p), t = p - s;
      const shown = (k: number) => (k <= s ? 1 : k === s + 1 ? t : 0);
      layers.forEach((el, k) => {
        const top = k < last ? shown(k + 1) : 0, bottom = 1 - shown(k);
        el.style.clipPath = `inset(${(top * 100).toFixed(3)}% 0 ${(bottom * 100).toFixed(3)}% 0)`;
      });
    };
    const zt = gsap.timeline({
      // From the moment the grid settles (so it settles on 36 + work friendly) until the tile nears the top
      scrollTrigger: {
        trigger: root, start: wide ? "center center" : "bottom bottom",
        endTrigger: q(".b-360"), end: "top 10%", scrub: reduced ? true : 0.8, invalidateOnRefresh: true,
      },
      onUpdate: renderZero,
    });
    zt.to(zero, { p: 0, duration: 0.12 });
    for (let k = 1; k <= last; k++) zt.to(zero, { p: k, duration: 0.25, ease: "power2.inOut" }).to(zero, { p: k, duration: k < last ? 0.2 : 0.18 });
    renderZero();
    const undoZero = () => layers.forEach((el) => { el.style.clipPath = ""; });

    if (reduced) return undoZero;

    const at = wide ? AT.wide : AT.narrow;
    const d = wide ? 1 : 0.7; // shorter travel on phones

    // VIBE: each letter's offset from its corner to its place in the centred square, measured from the
    // tile as it is laid out now (so it follows every size); the letter's own transform is taken out.
    const vibe = q(".b-vibe");
    const letters = [...vibe.querySelectorAll<HTMLElement>(".vc")];
    const gathered = (el: HTMLElement, i: number, axis: "x" | "y") => () => {
      const t = vibe.getBoundingClientRect(), r = el.getBoundingClientRect();
      const own = gsap.getProperty(el, axis) as number;
      if (axis === "x") return t.left + t.width * (0.5 + (i % 2 ? 1 : -1) * GATHER.x) - (r.left + r.width / 2 - own);
      return t.top + t.height * (0.5 + (i > 1 ? 1 : -1) * GATHER.y) - (r.top + r.height / 2 - own);
    };

    const moved = root.querySelectorAll(".b, .b-photo, .b-well-txt, .b360-mark, .vc");
    const tl = gsap.timeline({
      defaults: { ease: "power3.inOut", duration: 0.34 },
      scrollTrigger: {
        trigger: root,
        start: wide ? "top 88%" : "top 85%",
        end: wide ? "center center" : "bottom bottom",
        scrub: 0.8,
        invalidateOnRefresh: true,
      },
      // At rest, leave no finished clip or transform behind (an "inset(0%)" clip still softens the
      // tiles' edges by a pixel). Scrolling back re-applies them from the timeline as it reverses.
      onComplete: () => gsap.set(moved, { clearProps: "clipPath,transform" }),
    });

    // WELLNESS CAFE: the yellow opens left to right, then the words rise inside their mask
    tl.fromTo(q(".b-well"), { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, at.well)
      .fromTo(q(".b-well-txt"), { yPercent: 150 }, { yPercent: 0, ease: "power3.out", duration: 0.32 }, at.well + 0.12);

    // Woman: uncovered from the bottom while the picture sinks back into place
    tl.fromTo(q(".b-woman"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, at.woman)
      .fromTo(q(".b-woman .b-photo"), { scale: 1.14, yPercent: 7 * d }, { scale: 1, yPercent: 0, ease: "power2.out", duration: 0.5 }, at.woman);

    // Video: wiped in from the top; playback is BentoVideo's alone and is never restarted from here
    tl.fromTo(q(".b-video"), { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, at.video)
      .fromTo(q(".b-video .b-photo"), { scale: 1.1 }, { scale: 1, ease: "power2.out", duration: 0.46 }, at.video);

    // Chef: uncovered from the top, the picture settling down into its crop
    tl.fromTo(q(".b-chef"), { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, at.chef)
      .fromTo(q(".b-chef .b-photo"), { scale: 1.12, yPercent: -6 * d }, { scale: 1, yPercent: 0, ease: "power2.out", duration: 0.5 }, at.chef);

    // VIBE: the tile stays whole; the four letters open out from the centred square to the corners
    letters.forEach((el, i) => tl.fromTo(el,
      { x: gathered(el, i, "x"), y: gathered(el, i, "y") },
      { x: 0, y: 0, ease: "power2.inOut", duration: 0.56 }, at.vibe + 0.06));

    // 360: carries on the chef's downward wipe, then the mark rises and settles to full size
    tl.fromTo(q(".b-360"), { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.26 }, at.n360)
      .fromTo(q(".b360-mark"), { scale: 0.9, yPercent: 18 }, { scale: 1, yPercent: 0, ease: "power3.out", duration: 0.34 }, at.n360 + 0.1);

    // Smoothie bowl: a diagonal edge sweeps in from the bottom-right corner; the bowl turns and settles
    tl.fromTo(q(".b-bowl"), { clipPath: "polygon(100% 100%, 100% 100%, 100% 100%)" }, { clipPath: "polygon(-100% 100%, 100% -100%, 100% 100%)", duration: 0.4 }, at.bowl)
      .fromTo(q(".b-bowl .b-photo"), { scale: 1.12, rotation: 2 * d }, { scale: 1, rotation: 0, ease: "power2.out", duration: 1 - at.bowl }, at.bowl);

    tl.set({}, {}, 1); // the timeline always ends at 1, where every tile is at rest

    // Throughout the grid's passage: each photo tile follows its own way through the viewport (top
    // entering at the bottom to bottom leaving at the top), so the four move slightly out of step.
    // Scrubbed both ways; --p (0 to 1) drives the CSS scale / translate in site.css.
    const PHOTO_TILES: [string, number][] = [[".b-woman", 0.7], [".b-video", 0.9], [".b-chef", 0.8], [".b-bowl", 1]];
    const travel = PHOTO_TILES.map(([sel, scrub]) => gsap.fromTo(q(sel), { "--p": 0 }, {
      "--p": 1, ease: "none",
      scrollTrigger: { trigger: q(sel), start: "top bottom", end: "bottom top", scrub },
    }));

    return () => {
      undoZero();
      travel.forEach((t) => { t.scrollTrigger?.kill(); t.kill(); (t.targets()[0] as HTMLElement).style.removeProperty("--p"); });
    };
  });
  return <section ref={ref} {...props}>{children}</section>;
}
