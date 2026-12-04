"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { fontFaces, fontKit } from "@/lib/fonts";
import { reveal } from "@/lib/reveal";

const START = 15; // degrees drawn before any progress
const MIN = 1.9; // shortest loading time, in seconds
const LIMIT = 5500; // give up waiting after this, in milliseconds

/** Waits for the Adobe stylesheet, then for the two weights used above the fold. */
const fonts = async () => {
  const link = document.querySelector<HTMLLinkElement>(`link[href="${fontKit}"]`);
  if (link && link.dataset.ready === undefined) await new Promise((r) => { link.addEventListener("load", r); link.addEventListener("error", r); });
  await Promise.all(fontFaces.map((f) => document.fonts.load(f)));
};

/** A plate that draws itself with real progress. Only runs on a full page load. */
export default function Loader() {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const root = ref.current;
    const html = document.documentElement;
    if (!root || html.dataset.loading === undefined) { reveal(); return; }
    const arc = root.querySelector<SVGCircleElement>(".ld-arc")!;
    const num = root.querySelector<SVGTextElement>(".ld-num")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('main img[fetchpriority="high"], main img[loading="eager"]')).slice(0, 6);
    const jobs: Promise<unknown>[] = [fonts(), ...imgs.map((i) => i.decode())];
    let loaded = 0;
    jobs.forEach((j) => j.catch(() => {}).then(() => { loaded += 1; }));
    let late = false;
    const limit = window.setTimeout(() => { late = true; }, LIMIT);

    let shown = START / 360, time = 0, tl: gsap.core.Timeline | null = null;
    const draw = () => {
      const deg = Math.round(shown * 360);
      arc.setAttribute("stroke-dasharray", shown >= 1 ? "none" : `${(shown * 360).toFixed(2)} 360`);
      num.textContent = String(deg);
      root.setAttribute("aria-valuenow", String(deg));
    };
    const finish = () => {
      gsap.ticker.remove(tick);
      tl = gsap.timeline({ onComplete: () => setDone(true) })
        .to(num, { autoAlpha: 0, duration: 0.4, ease: "power2.out" }, 0.15)
        .add(() => { html.dataset.loading = "reveal"; reveal(); }, "+=0.55")
        .to(root.querySelector("svg"), reduced ? { opacity: 0, duration: 0.3 } : { scale: 0.86, opacity: 0, duration: 0.6, ease: "power3.inOut" })
        .to(root, { opacity: 0, duration: 0.6, ease: "power2.inOut" }, "<0.15")
        .add(() => { delete html.dataset.loading; });
    };
    const tick = (_: number, delta: number) => {
      const dt = Math.min(delta, 100) / 1000;
      time += dt;
      const pace = gsap.parseEase("sine.inOut")(Math.min(1, time / (reduced ? 0.6 : MIN)));
      const goal = Math.min(pace, late ? 1 : loaded / jobs.length);
      shown = Math.max(shown, shown + (goal - shown) * (1 - Math.exp(-dt * 9)));
      if (goal === 1 && shown > 0.998) shown = 1;
      draw();
      if (shown === 1) finish();
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); clearTimeout(limit); tl?.kill(); };
  }, []);

  if (done) return null;
  return (
    <div ref={ref} className="loader" data-lenis-prevent role="progressbar" aria-label="Loading CAFE360" aria-valuemin={0} aria-valuemax={360} aria-valuenow={START}>
      <svg viewBox="-261 -261 522 522" aria-hidden>
        <circle className="ld-arc" r="216" fill="none" stroke="#fff" strokeWidth="90" pathLength="360" strokeDasharray={`${START} 360`} transform="rotate(-90)" />
        <circle r="156" fill="#fff" />
        <text className="ld-num" textAnchor="middle" dominantBaseline="central">{START}</text>
      </svg>
    </div>
  );
}
