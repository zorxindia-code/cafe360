"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";

let lenis: Lenis | null = null;

/** Holds the page still, for example while the menu is open. */
export const holdScroll = (on: boolean) => { if (on) lenis?.stop(); else lenis?.start(); };

/** Glides the page to y (jumps, when motion is reduced). */
export const scrollToY = (y: number, duration = 1.4) => {
  if (lenis) lenis.scrollTo(y, { duration });
  else window.scrollTo({ top: y, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
};

/** The only smooth scroller on the site. Touch screens keep their own native scrolling. */
export default function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tick = (t: number) => lenis?.raf(t * 1000);
    const start = () => {
      lenis?.destroy();
      lenis = null;
      if (reduced.matches) return;
      lenis = new Lenis({ autoRaf: false, anchors: true, lerp: 0.12 });
      lenis.on("scroll", ScrollTrigger.update);
    };
    start();
    gsap.ticker.add(tick);
    reduced.addEventListener("change", start);

    // Filters, fonts and images can change the page height, so positions are measured again
    let height = 0, timer = 0;
    const ro = new ResizeObserver(() => {
      const h = document.body.offsetHeight;
      if (Math.abs(h - height) < 2) return;
      height = h;
      clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    ro.observe(document.body);
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => {
      ro.disconnect(); clearTimeout(timer);
      reduced.removeEventListener("change", start);
      gsap.ticker.remove(tick);
      lenis?.destroy(); lenis = null;
    };
  }, []);

  const path = usePathname();
  useEffect(() => {
    // Stop any leftover glide from the page before, and keep where Next put us
    const id = requestAnimationFrame(() => {
      lenis?.resize();
      lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [path]);
  return null;
}
