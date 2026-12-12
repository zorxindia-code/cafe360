"use client";
import { useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
if (typeof window !== "undefined") ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };

/** Phones and tablets: their height changes on its own while scrolling (the address bar). */
export const isTouchScreen = () => typeof window !== "undefined" && window.matchMedia("(hover: none) and (pointer: coarse)").matches;

let screen = { w: 0, h: 0 };
/**
 * The screen height that pinned sections measure their scroll length in: the small viewport (CSS
 * svh, the height with the address bar shown). window.innerHeight grows and shrinks as a phone's
 * address bar hides and shows; used for a pin's length, every refresh after that (a font or an image
 * changing the page height) made the pin longer or shorter and moved everything after it, which
 * pulled the page back to the pinned section. On touch screens it is measured again only when the
 * width changes (turning the device); elsewhere on every refresh, as before.
 */
export function screenHeight(): number {
  const w = window.innerWidth;
  if (screen.h && w === screen.w && isTouchScreen()) return screen.h;
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none";
  document.body.appendChild(probe);
  const h = probe.offsetHeight || window.innerHeight;
  probe.remove();
  screen = { w, h };
  return h;
}
export type Env = { wide: boolean; reduced: boolean } & Record<string, boolean>;

/**
 * Runs motion inside gsap.matchMedia, so everything is undone on resize, hide or unmount. `extra`
 * adds media queries of a component's own: crossing one re-runs the setup, as crossing 760px does.
 */
export function useMotion<T extends HTMLElement>(setup: (root: T, env: Env) => void | (() => void), extra?: Record<string, string>): RefObject<T | null> {
  const ref = useRef<T>(null);
  const fn = useRef(setup);
  const queries = useRef(extra);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const mm = gsap.matchMedia(root);
    mm.add(
      { wide: "(min-width: 761px)", narrow: "(max-width: 760px)", reduced: "(prefers-reduced-motion: reduce)", ...queries.current },
      (c) => fn.current(root, c.conditions as Env),
    );
    return () => mm.revert();
  }, []);
  return ref;
}
