"use client";
import { useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
if (typeof window !== "undefined") ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };
export type Env = { wide: boolean; reduced: boolean };

/** Runs motion inside gsap.matchMedia, so everything is undone on resize, hide or unmount. */
export function useMotion<T extends HTMLElement>(setup: (root: T, env: Env) => void | (() => void)): RefObject<T | null> {
  const ref = useRef<T>(null);
  const fn = useRef(setup);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const mm = gsap.matchMedia(root);
    mm.add(
      { wide: "(min-width: 761px)", narrow: "(max-width: 760px)", reduced: "(prefers-reduced-motion: reduce)" },
      (c) => fn.current(root, c.conditions as Env),
    );
    return () => mm.revert();
  }, []);
  return ref;
}
