"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { CustomEase } from "gsap/CustomEase";
import { fontFaces, fontKit } from "@/lib/fonts";
import { finishIntro, heroPlaced, reveal } from "@/lib/reveal";

gsap.registerPlugin(CustomEase);
// Starts gently, gathers speed, then settles exactly on the dish with no overshoot
const grow = CustomEase.create("c360-grow", "M0,0 C0.5,0 0.18,1 1,1");

const START = 15; // degrees drawn before any progress
const LIMIT = 5500; // give up waiting after this, in milliseconds
const INK = "#E0E0E0"; // the plate while loading; pure white only during the intro's light sweep
/** Shortest loading time in seconds. */
const MIN = { intro: 1.9, standard: 0.8, reduced: 0.5 };

/** Waits for the Adobe stylesheet, then for the two weights used above the fold. */
const fonts = async () => {
  const link = document.querySelector<HTMLLinkElement>(`link[href="${fontKit}"]`);
  if (link && link.dataset.ready === undefined) await new Promise((r) => { link.addEventListener("load", r); link.addEventListener("error", r); });
  await Promise.all(fontFaces.map((f) => document.fonts.load(f)));
};

/**
 * The standard loader: a small plate that draws itself with real progress, on full page loads.
 * On the first homepage entry (and a homepage refresh) it becomes the intro: the plate shines,
 * grows into the exact place and shape of the centre dish, turns into the real photo, and the
 * landing page opens out from it.
 */
export default function Loader() {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const root = ref.current;
    const html = document.documentElement;
    if (!root || html.dataset.loading === undefined) { reveal("plain"); finishIntro(); return; }
    const svg = root.querySelector<SVGSVGElement>("svg")!;
    const veil = root.querySelector<HTMLElement>(".ld-veil")!;
    const arc = root.querySelector<SVGCircleElement>(".ld-arc")!;
    const num = root.querySelector<SVGTextElement>(".ld-num")!;
    const $ = (s: string) => root.querySelector<SVGRectElement>(s)!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const intro = html.dataset.intro !== undefined && !reduced;
    const dish = html.dataset.intro !== undefined ? document.querySelector<HTMLImageElement>(".plate:first-child .plate-body") : null;

    const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('main img[fetchpriority="high"], main img[loading="eager"]')).slice(0, 6);
    const jobs: Promise<unknown>[] = [fonts(), ...imgs.map((i) => i.decode())];
    if (dish) jobs.push(heroPlaced, dish.decode());
    let loaded = 0;
    jobs.forEach((j) => j.catch(() => {}).then(() => { loaded += 1; }));
    let late = false;
    const limit = window.setTimeout(() => { late = true; }, LIMIT);
    const min = reduced ? MIN.reduced : intro ? MIN.intro : MIN.standard;

    let shown = START / 360, time = 0, tl: gsap.core.Timeline | null = null;
    const draw = () => {
      const deg = Math.round(shown * 360);
      arc.setAttribute("stroke-dasharray", shown >= 1 ? "none" : `${(shown * 360).toFixed(2)} 360`);
      num.textContent = String(deg);
      root.setAttribute("aria-valuenow", String(deg));
    };
    const end = () => {
      delete html.dataset.loading; delete html.dataset.intro;
      window.removeEventListener("resize", resized);
      finishIntro();
      setDone(true);
    };

    // Standard: show the full plate for a moment, then lift
    const standard = (t: gsap.core.Timeline) => t
      .add(() => { html.dataset.loading = "reveal"; reveal("plain"); }, "+=0.15")
      .to(svg, reduced ? { opacity: 0, duration: 0.2 } : { scale: () => Number(gsap.getProperty(svg, "scaleX")) * 0.9, opacity: 0, duration: 0.35, ease: "power3.inOut" })
      .to(root, { opacity: 0, duration: 0.35, ease: "power2.inOut" }, "<0.05");

    // Intro: shine, grow into the dish, turn into the photo, open the page from the plate
    const handover = (t: gsap.core.Timeline, r: DOMRect) => {
      const s = svg.getBoundingClientRect(); // where it is now (small); clientWidth is its full drawn size
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      // The opening in the black layer: an oval that is exactly the dish's outline
      const hole = { rx: 0, ry: 0 };
      const cut = () => {
        const m = hole.rx > 0 ? `radial-gradient(ellipse ${hole.rx}px ${hole.ry}px at ${cx}px ${cy}px, transparent 99.4%, #000 100%)` : "none";
        veil.style.maskImage = m; veil.style.webkitMaskImage = m;
      };
      // Radii that clear every corner of the screen
      const k = Math.max(...[[0, 0], [innerWidth, 0], [0, innerHeight], [innerWidth, innerHeight]].map(([x, y]) => Math.hypot((x - cx) / (r.width / 2), (y - cy) / (r.height / 2)))) * 1.04;
      const wipe = $(".ld-wipe"), glint = $(".ld-glint");

      t.add(() => { html.dataset.loading = "reveal"; reveal("intro"); }, 0.05) // page at rest under the black layer
        .add("shine", 0.1)
        .fromTo($(".ld-flare"), { attr: { x: -640 } }, { attr: { x: 520 }, duration: 0.25, ease: "power1.inOut" }, "shine")
        .to(svg, { color: "#FFFFFF", duration: 0.22, ease: "power1.out" }, "shine+=0.06")
        .add("grow", "shine+=0.18")
        // one object: centre, width and height all arrive together; circle eases into the dish's oval
        .to(svg, { x: cx - (s.left + s.width / 2), y: cy - (s.top + s.height / 2), scaleX: r.width / svg.clientWidth, scaleY: r.height / svg.clientHeight, duration: 0.72, ease: grow }, "grow")
        .add(() => { hole.rx = r.width / 2; hole.ry = r.height / 2; cut(); }, "grow+=0.72") // hidden exactly under the plate
        .add("turn", "grow+=0.72")
        // the light sweeps across; behind it the icon gives way to the real plate and food
        .fromTo(wipe, { attr: { x: -300 } }, { attr: { x: 300 }, duration: 0.45, ease: "power1.inOut" }, "turn")
        .fromTo(glint, { attr: { x: -360 }, opacity: 0.8 }, { attr: { x: 240 }, duration: 0.45, ease: "power1.inOut" }, "turn")
        .to(glint, { opacity: 0, duration: 0.12 }, "turn+=0.35")
        // the opening grows out from the plate and uncovers the whole landing page
        .to(hole, { rx: (r.width / 2) * k, ry: (r.height / 2) * k, duration: 0.45, ease: "power2.in", onUpdate: cut }, "turn+=0.2")
        .add(() => {}, "+=0.1"); // settle
    };

    // If the window changes size mid-way, finish straight away rather than miss the dish
    const resized = () => { if (tl && intro) tl.progress(1); };

    const finish = () => {
      gsap.ticker.remove(tick);
      tl = gsap.timeline({ onComplete: end }).to(num, { autoAlpha: 0, duration: 0.12, ease: "power1.out" }, 0);
      const r = dish?.getBoundingClientRect();
      if (intro && r && r.width > 0) { window.addEventListener("resize", resized); handover(tl, r); }
      else standard(tl);
    };
    const tick = (_: number, delta: number) => {
      const dt = Math.min(delta, 100) / 1000;
      time += dt;
      const pace = gsap.parseEase("sine.inOut")(Math.min(1, time / min));
      const goal = Math.min(pace, late ? 1 : loaded / jobs.length);
      shown = Math.max(shown, shown + (goal - shown) * (1 - Math.exp(-dt * 9)));
      if (goal === 1 && shown > 0.998) shown = 1;
      draw();
      if (shown === 1) finish();
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); clearTimeout(limit); tl?.kill(); window.removeEventListener("resize", resized); };
  }, []);

  if (done) return null;
  return (
    <div ref={ref} className="loader" data-lenis-prevent role="progressbar" aria-label="Loading CAFE360" aria-valuemin={0} aria-valuemax={360} aria-valuenow={START}>
      <div className="ld-veil" />
      <svg viewBox="-261 -261 522 522" style={{ color: INK }} aria-hidden>
        <defs>
          <mask id="ld-plate" maskUnits="userSpaceOnUse" x="-261" y="-261" width="522" height="522">
            <circle r="261" fill="#fff" />
          </mask>
          {/* what is still icon: everything on the far side of the moving light */}
          <mask id="ld-left" maskUnits="userSpaceOnUse" x="-261" y="-261" width="522" height="522">
            <g transform="rotate(24)"><rect className="ld-wipe" x="-300" y="-420" width="1200" height="840" fill="#fff" filter="url(#ld-soft)" /></g>
          </mask>
          <filter id="ld-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16" /></filter>
        </defs>
        <g mask="url(#ld-left)">
          <circle className="ld-arc" r="216" fill="none" stroke="currentColor" strokeWidth="90" pathLength="360" strokeDasharray={`${START} 360`} transform="rotate(-90)" />
          <circle r="163.5" fill="none" stroke="#000" strokeWidth="15" />
          <circle r="156" fill="currentColor" />
          <g mask="url(#ld-plate)"><g transform="rotate(24)"><rect className="ld-flare" x="-640" y="-420" width="120" height="840" fill="#fff" filter="url(#ld-soft)" /></g></g>
          <text className="ld-num" textAnchor="middle" dominantBaseline="central">{START}</text>
        </g>
        <g mask="url(#ld-plate)"><g transform="rotate(24)"><rect className="ld-glint" x="-360" y="-420" width="120" height="840" fill="#fff" opacity="0" filter="url(#ld-soft)" /></g></g>
      </svg>
    </div>
  );
}
