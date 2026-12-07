"use client";
import { gsap, useMotion } from "@/lib/gsap";

/** Where each tile's entrance sits on the one timeline (0 to 1): phones follow the tiles down the page. */
const AT = {
  wide: { well: 0, chef: 0.08, woman: 0.14, vibe: 0.2, video: 0.24, n360: 0.36, bowl: 0.42 },
  narrow: { well: 0, woman: 0.1, video: 0.16, chef: 0.32, vibe: 0.36, n360: 0.46, bowl: 0.6 },
};

/**
 * The bento grid's motion. The grid itself is rendered on the server (Bento.tsx); this only moves it.
 * One scrubbed timeline brings the seven tiles in as the section scrolls up and settles on the exact
 * resting frame once the grid reaches its viewing position (desktop: centred; phones: fully in view).
 * Past that, the photos only drift a little, through the separate CSS `scale` / `translate` properties
 * (driven by --drift), so the entrance and the drift never fight over the same transform.
 * The 360 tile's zero changes icon only while the grid is on screen.
 */
export default function BentoMotion({ children, ...props }: React.ComponentProps<"section">) {
  const ref = useMotion<HTMLElement>((root, { wide, reduced }) => {
    const io = new IntersectionObserver(([e]) => root.classList.toggle("is-near", e.isIntersecting));
    io.observe(root);
    const done = () => { io.disconnect(); root.classList.remove("is-near"); };
    if (reduced) return done;

    const q = (s: string) => root.querySelector<HTMLElement>(s)!;
    const at = wide ? AT.wide : AT.narrow;
    const d = wide ? 1 : 0.7; // shorter travel on phones

    // VIBE: every letter starts at the tile's centre. The corner letters travel with their inner twin
    // (the same glyph, so the pair reads as one letter) and then carry on out to the corners.
    const vibe = q(".b-vibe");
    const inner = [...vibe.querySelectorAll<HTMLElement>(".vibe-mid > span")];
    const outer = [...vibe.querySelectorAll<HTMLElement>(".vc")];
    const mid = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2 - (gsap.getProperty(el, "x") as number), y: r.top + r.height / 2 - (gsap.getProperty(el, "y") as number) };
    };
    const centre = () => { const r = vibe.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    const from = (el: HTMLElement, to: () => { x: number; y: number }, axis: "x" | "y") => () => to()[axis] - mid(el)[axis];

    const tl = gsap.timeline({
      defaults: { ease: "power3.inOut", duration: 0.34 },
      scrollTrigger: {
        trigger: root,
        start: wide ? "top 88%" : "top 85%",
        end: wide ? "center center" : "bottom bottom",
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
      // At rest, leave no finished clip or transform behind (an "inset(0%)" clip still softens the
      // tiles' edges by a pixel). Scrolling back re-applies them from the timeline as it reverses.
      onComplete: () => gsap.set(moved, { clearProps: "clipPath,transform" }),
    });
    const moved = root.querySelectorAll(".b, .b-photo, .b-well-txt, .b360-mark, .vibe-mid > span, .vc");

    // WELLNESS CAFE: the yellow opens left to right, then the words rise inside their mask
    tl.fromTo(q(".b-well"), { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, at.well)
      .fromTo(q(".b-well-txt"), { yPercent: 150 }, { yPercent: 0, ease: "power3.out", duration: 0.3 }, at.well + 0.14);

    // Woman: uncovered from the bottom while the picture sinks back into place
    tl.fromTo(q(".b-woman"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, at.woman)
      .fromTo(q(".b-woman .b-photo"), { scale: 1.18, yPercent: 8 * d }, { scale: 1, yPercent: 0, ease: "power2.out", duration: 0.5 }, at.woman);

    // Video: wiped in from the top (playback is left to BentoVideo)
    tl.fromTo(q(".b-video"), { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, at.video)
      .fromTo(q(".b-video .b-photo"), { scale: 1.12 }, { scale: 1, ease: "power2.out", duration: 0.46 }, at.video);

    // Chef: uncovered from the top, the picture settling down into its crop
    tl.fromTo(q(".b-chef"), { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, at.chef)
      .fromTo(q(".b-chef .b-photo"), { scale: 1.16, yPercent: -8 * d }, { scale: 1, yPercent: 0, ease: "power2.out", duration: 0.5 }, at.chef);

    // VIBE: the green opens from its centre; the letters spread to the inner square, the corner set onwards
    tl.fromTo(vibe, { clipPath: "inset(50% 50% 50% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.3 }, at.vibe);
    inner.forEach((el) => tl.fromTo(el, { x: from(el, centre, "x"), y: from(el, centre, "y") }, { x: 0, y: 0, duration: 0.3 }, at.vibe + 0.06));
    outer.forEach((el, i) => {
      const twin = () => mid(inner[i]);
      tl.fromTo(el, { x: from(el, centre, "x"), y: from(el, centre, "y") }, { x: from(el, twin, "x"), y: from(el, twin, "y"), duration: 0.3, immediateRender: true }, at.vibe + 0.06)
        .to(el, { x: 0, y: 0, duration: 0.3 }, at.vibe + 0.36);
    });

    // 360: carries on the chef's downward wipe, then the mark rises and settles to full size
    tl.fromTo(q(".b-360"), { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.26 }, at.n360)
      .fromTo(q(".b360-mark"), { scale: 0.86, clipPath: "inset(100% 0% 0% 0%)" }, { scale: 1, clipPath: "inset(0% 0% 0% 0%)", ease: "power3.out", duration: 0.34 }, at.n360 + 0.12);

    // Smoothie bowl: a diagonal edge sweeps in from the bottom-right corner; the bowl turns and settles
    tl.fromTo(q(".b-bowl"), { clipPath: "polygon(100% 100%, 100% 100%, 100% 100%)" }, { clipPath: "polygon(-100% 100%, 100% -100%, 100% 100%)", duration: 0.4 }, at.bowl)
      .fromTo(q(".b-bowl .b-photo"), { scale: 1.2, rotation: 4 * d }, { scale: 1, rotation: 0, ease: "power2.out", duration: 1 - at.bowl }, at.bowl);

    tl.set({}, {}, 1); // the timeline always ends at 1, where every tile is at rest

    // Afterwards, a little further on: a slight drift inside the tiles as the grid scrolls on
    const drift = gsap.fromTo(root, { "--drift": 0 }, {
      "--drift": 1, ease: "none",
      scrollTrigger: { trigger: root, start: wide ? "center 42%" : "bottom 92%", end: "bottom top", scrub: 0.6 },
    });

    return () => {
      done();
      drift.scrollTrigger?.kill(); drift.kill();
      root.style.removeProperty("--drift");
    };
  });
  return <section ref={ref} {...props}>{children}</section>;
}
