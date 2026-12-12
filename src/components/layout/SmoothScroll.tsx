"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import type Lenis from "lenis";
import { gsap, ScrollTrigger, isTouchScreen } from "@/lib/gsap";

let lenis: Lenis | null = null;
let held = false;

/** Holds the page still, for example while the menu is open. */
export const holdScroll = (on: boolean) => { held = on; if (on) lenis?.stop(); else lenis?.start(); };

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
    // The scroller is fetched on its own, after the page has started, so it never delays the first screen
    let Smooth: typeof Lenis | null = null;
    let dead = false;
    const start = () => {
      lenis?.destroy();
      lenis = null;
      if (reduced.matches || !Smooth) return;
      lenis = new Smooth({ autoRaf: false, anchors: true, lerp: 0.12 });
      lenis.on("scroll", ScrollTrigger.update);
      if (held) lenis.stop();
    };
    import("lenis").then((m) => { if (dead) return; Smooth = m.default; start(); });
    gsap.ticker.add(tick);
    reduced.addEventListener("change", start);

    // Filters, fonts and images can change the page height, so positions are measured again. On
    // touch screens only once the page has stopped moving: a refresh during a swipe would interrupt
    // its momentum and could move the page under the finger.
    let height = 0, timer = 0, lastScroll = 0;
    const onScroll = () => { lastScroll = performance.now(); };
    window.addEventListener("scroll", onScroll, { passive: true });
    const refreshWhenStill = () => {
      clearTimeout(timer);
      const wait = isTouchScreen() ? 300 - (performance.now() - lastScroll) : 0;
      timer = window.setTimeout(() => (wait > 0 ? refreshWhenStill() : ScrollTrigger.refresh()), Math.max(200, wait));
    };
    const ro = new ResizeObserver(() => {
      const h = document.body.offsetHeight;
      if (Math.abs(h - height) < 2) return;
      height = h;
      refreshWhenStill();
    });
    ro.observe(document.body);
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => {
      dead = true;
      ro.disconnect(); clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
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
