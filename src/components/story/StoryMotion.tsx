"use client";
import type { ReactNode } from "react";
import { gsap, useMotion } from "@/lib/gsap";

/**
 * Our Story's motion, all from markup hints, so the page itself stays a server component:
 *   [data-lines]  heading lines rise out of their windows as they come into view
 *   [data-wipe]   pictures open from the bottom up, tied to the scroll
 *   [data-par]    the picture inside moves a little against the scroll
 *   [data-rise]   the three values come up one after another
 * The text is in the HTML from the start; with reduced motion nothing moves.
 */
export default function StoryMotion({ children }: { children: ReactNode }) {
  const ref = useMotion<HTMLDivElement>((root, { reduced, wide }) => {
    root.classList.add("is-in"); // hands the opening heading over from CSS to the timeline below
    if (reduced) return;
    const q = gsap.utils.toArray<HTMLElement>;

    q("[data-lines]", root).forEach((h, i) => {
      const lines = h.querySelectorAll(".st-line > span");
      const first = i === 0;
      gsap.fromTo(lines, { yPercent: 108 }, {
        yPercent: 0, duration: first ? 1 : 0.9, ease: "power4.out", stagger: 0.08, delay: first ? 0.1 : 0,
        scrollTrigger: first ? undefined : { trigger: h, start: "top 88%", toggleActions: "play none none reverse" },
      });
    });

    q("[data-wipe]", root).forEach((el) => {
      gsap.fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, {
        clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 95%", end: wide ? "top 55%" : "top 70%", scrub: 0.6 },
      });
    });

    q("[data-par]", root).forEach((img) => {
      gsap.fromTo(img, { yPercent: -5, scale: 1.1 }, {
        yPercent: 5, scale: 1.1, ease: "none",
        scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true },
      });
    });

    const values = q("[data-rise]", root);
    if (values.length) {
      gsap.fromTo(values, { y: 48, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, duration: 0.8, ease: "power3.out", stagger: 0.12,
        scrollTrigger: { trigger: values[0].parentElement, start: "top 82%", toggleActions: "play none none reverse" },
      });
    }
  });
  return <div ref={ref} className="st-root">{children}</div>;
}
