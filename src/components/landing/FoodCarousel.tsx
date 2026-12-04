"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { heroProducts as items } from "@/data/hero-products";
import { carouselConfig as cfg, compact, pickLayout } from "@/lib/carousel-config";
import { claimEntrance, introFinished, placeHero, revealed, type Entrance } from "@/lib/reveal";
import { backgroundAt } from "@/lib/palette";

type Api = { go: (dir: number) => void; setPaused: (p: boolean) => void };
const N = items.length;
const mod = (n: number) => ((n % N) + N) % N;
const RATIO = 0.85; // typical plate height / width
const RAD = Math.PI / 180;

export default function FoodCarousel() {
  const list = useRef<HTMLUListElement>(null);
  const api = useRef<Api | null>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    const hero = list.current!.closest<HTMLElement>(".hero")!;
    const plates = Array.from(list.current!.children) as HTMLElement[];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    // One shared value turns the whole wheel. 1 = one plate.
    const wheel = { turn: 0, lift: 0 };
    let target = 0;
    let geo: { cx: number; cy: number; rx: number; ry: number; d: number; side: number; h: number } | null = null;
    let userPaused = reduced.matches;
    let dragging = false;
    let ready = false;
    let inView = true;
    let holding = false; // the intro is still handing over
    let shown = 0;
    let timer: gsap.core.Tween | null = null;
    let tween: gsap.core.Tween | null = null;

    const render = () => {
      if (!geo) return;
      const { cx, cy, rx, ry, d, side, h } = geo;
      plates.forEach((el, i) => {
        // signed distance from the centre, in steps, wrapped while off screen
        const off = mod(i - wheel.turn + N / 2) - N / 2;
        const visible = Math.abs(off) < cfg.visibleSteps;
        el.style.visibility = visible ? "visible" : "hidden";
        if (!visible) return;
        const a = off * cfg.stepAngle * RAD;
        const near = Math.min(1, Math.abs(off));
        const s = 1 - (1 - side) * (1 - Math.cos(near * Math.PI)) / 2;
        const p = items[i];
        const w = d * p.scale;
        const ph = (w * p.height) / p.width;
        const x = cx + rx * Math.sin(a) + (p.offset?.x ?? 0) * w;
        // line plates up by their top edge, so each overlaps the logo equally
        const y = cy + (1 - near) * (ph - d * RATIO) / 2 + ry * (1 - Math.cos(a)) + (p.offset?.y ?? 0) * w + wheel.lift * h * (1 + 0.15 * Math.abs(off));
        el.style.zIndex = String(10 - Math.round(near * 4) - Math.round(Math.abs(off)));
        el.style.setProperty("--tilt", `${(off * cfg.tilt).toFixed(3)}deg`);
        el.style.transform = `translate3d(${(x - w / 2).toFixed(2)}px,${(y - ph / 2).toFixed(2)}px,0) scale(${s.toFixed(4)})`;
      });
      // The page always opens on the first colour, so ignore the entrance's run-up
      const tone = ready ? wheel.turn : 0;
      document.documentElement.style.setProperty("--hero-bg", backgroundAt(tone));
      const now = mod(Math.round(tone));
      if (now !== shown) setActive((shown = now));
    };

    const measure = () => {
      const w = hero.clientWidth;
      const h = hero.clientHeight;
      const mark = hero.querySelector<HTMLElement>(".hero-logo")!;
      const a = cfg.stepAngle * RAD;
      const mode = getComputedStyle(hero).getPropertyValue("--mode").trim();
      if (mode === "stack" || mode === "side") {
        // Phones and tablets: one plate at rest. Neighbours wait just past the edges,
        // on the same wheel, and only come into view while it turns.
        const l = compact[mode];
        const m = mark.getBoundingClientRect();
        const hr = hero.getBoundingClientRect();
        const ctl = hero.querySelector<HTMLElement>(".ctl-pause")!.offsetTop;
        const nav = hero.querySelector<HTMLElement>(".nav")!.offsetHeight;
        const floor = ctl - l.gap * h;
        let cx: number, cy: number, d: number;
        if (mode === "stack") {
          // under the logo, centred in the space down to the controls
          const top = m.bottom - hr.top - l.overlap * m.height;
          d = Math.min((floor - top) / RATIO, l.maxWidth * w);
          cx = w / 2;
          cy = (top + floor) / 2;
        } else {
          // beside the logo, level with it, clear of its right edge
          const left = m.right - hr.left + 0.04 * w;
          const across = w - left;
          cy = m.top - hr.top + m.height / 2;
          d = Math.min((2 * Math.min(cy - nav, floor - cy)) / RATIO, l.maxWidth * across);
          cx = left + across / 2;
        }
        const nw = d * l.sideScale;
        // Far enough that the neighbour's tilted plate and shadow clear the screen,
        // or, with peek, so that only that share of its width shows at the edge
        const out = l.peek ? w / 2 + nw * (0.5 - l.peek) : Math.max(w - cx, cx) + nw * 0.9;
        geo = { cx, cy, d, h, side: l.sideScale, rx: out / Math.sin(a), ry: (l.drop * h) / (1 - Math.cos(a)) };
        hero.style.setProperty("--plate-x", `${cx}px`);
      } else {
        const l = pickLayout(w, h);
        const top = mark.offsetTop + (1 - l.overlap) * mark.offsetHeight;
        const room = l.bottom * h - top;
        const d = Math.min(room / RATIO, l.maxWidth * w);
        const cy = top + (d * RATIO) / 2 + (room - d * RATIO) * l.spare;
        geo = { cx: w / 2, cy, d, h, side: l.sideScale, rx: (l.sideX * w) / Math.sin(a), ry: Math.max(0, l.sideY * h - cy) / (1 - Math.cos(a)) };
        hero.style.removeProperty("--plate-x");
      }
      plates.forEach((el, i) => el.style.setProperty("--w", `${geo!.d * items[i].scale}px`));
      render();
    };

    const schedule = () => {
      timer?.kill();
      if (!ready || holding || userPaused || dragging || !inView || document.hidden) return;
      timer = gsap.delayedCall(cfg.hold, () => go(1));
    };
    const moveTo = (to: number, duration: number, ease: string) => {
      timer?.kill();
      tween?.kill();
      target = to;
      tween = gsap.to(wheel, { turn: to, duration: reduced.matches ? 0 : duration, ease, onUpdate: render, onComplete: () => { render(); schedule(); } });
    };
    const go = (dir: number) => {
      if (!ready || holding || dragging) return;
      const to = target + dir;
      if (Math.abs(to - wheel.turn) > cfg.maxQueue) return; // ignore button mashing
      const mid = tween?.isActive();
      moveTo(to, cfg.duration, mid ? "power3.out" : cfg.ease);
    };
    api.current = {
      go,
      setPaused: (p) => { userPaused = p; setPaused(p); schedule(); },
    };

    // Entrance
    const intro = gsap.timeline({ paused: true, onComplete: () => { ready = true; schedule(); } });
    const start = (entrance: Entrance) => {
      measure();
      hero.classList.add("is-entering"); // lifts the CSS that hides content before the entrance
      if (reduced.matches) { ready = true; return; }
      if (entrance === "intro") {
        // The intro reveals the landing page through a plate-shaped opening, so everything is
        // already at rest underneath. The wheel holds still until the handover has finished.
        holding = true;
        ready = true;
        render();
        introFinished.then(() => { holding = false; if (!dead) schedule(); });
        return;
      }
      wheel.lift = 1;
      wheel.turn = -0.55;
      intro
        .from(hero.querySelector(".nav"), { y: -14, autoAlpha: 0, duration: 0.6, ease: "power2.out" }, 0.1)
        .from(hero.querySelector(".hero-logo-inner"), { yPercent: 102, duration: 0.95, ease: "power4.out" }, 0.2)
        .to(wheel, { lift: 0, turn: 0, duration: 1.4, ease: "power3.out", onUpdate: render }, 0.55)
        .from(hero.querySelectorAll(".ctl"), { autoAlpha: 0, duration: 0.5 }, 1.5);
      render();
      intro.play();
    };

    // Drag and swipe
    let pid = -1, x0 = 0, y0 = 0, t0 = 0, lastX = 0, lastT = 0, vel = 0;
    const stepPx = () => hero.clientWidth * 0.46;
    const down = (e: PointerEvent) => {
      if (!ready || pid !== -1 || e.button !== 0 || (e.target as Element).closest("button,[data-no-drag]")) return;
      pid = e.pointerId; x0 = lastX = e.clientX; y0 = e.clientY; lastT = e.timeStamp; vel = 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== pid) return;
      if (!dragging) {
        const dx = e.clientX - x0;
        if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY - y0)) return;
        dragging = true; timer?.kill(); tween?.kill(); t0 = wheel.turn; x0 = e.clientX;
        hero.setPointerCapture(pid); hero.classList.add("is-dragging");
      }
      const dt = e.timeStamp - lastT;
      if (dt > 0) vel = 0.6 * vel + 0.4 * ((e.clientX - lastX) / dt);
      lastX = e.clientX; lastT = e.timeStamp;
      wheel.turn = t0 - gsap.utils.clamp(-1.6, 1.6, (e.clientX - x0) / stepPx());
      render();
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== pid) return;
      pid = -1;
      if (!dragging) return;
      dragging = false; hero.classList.remove("is-dragging");
      const flick = e.timeStamp - lastT < 80 && Math.abs(vel) > 0.35 ? -Math.sign(vel) : 0;
      const to = flick > 0 ? Math.floor(wheel.turn) + 1 : flick < 0 ? Math.ceil(wheel.turn) - 1 : Math.round(wheel.turn);
      moveTo(to, cfg.snapDuration, cfg.snapEase);
    };

    const key = (e: KeyboardEvent) => {
      if (!inView || document.querySelector("dialog[open]") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") { setManual(true); go(1); }
      else if (e.key === "ArrowLeft") { setManual(true); go(-1); }
    };
    const visibility = () => {
      const anims = [tween, intro];
      anims.forEach((t) => (document.hidden ? t?.pause() : t && t.progress() < 1 && t.play()));
      if (document.hidden) timer?.kill();
      else if (!tween?.isActive()) schedule();
    };
    const motion = () => { if (reduced.matches) api.current?.setPaused(true); };

    const ro = new ResizeObserver(measure);
    ro.observe(hero);
    // Rest while the landing screen is scrolled away
    const io = new IntersectionObserver(([e]) => {
      if (inView === e.isIntersecting) return;
      inView = e.isIntersecting;
      if (!inView) timer?.kill();
      else if (!tween?.isActive()) schedule();
    });
    io.observe(hero);
    hero.addEventListener("pointerdown", down);
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerup", up);
    hero.addEventListener("pointercancel", up);
    window.addEventListener("keydown", key);
    document.addEventListener("visibilitychange", visibility);
    reduced.addEventListener("change", motion);

    let dead = false;
    const critical = [0, 1, N - 1].map((i) => plates[i].querySelector<HTMLImageElement>(".plate-body")!);
    const decoded = Promise.allSettled([document.fonts.ready, ...critical.map((img) => img.decode())]);
    const limit = new Promise((r) => setTimeout(r, 2500));
    Promise.race([decoded, limit])
      .then(() => {
        // Place the plates now, under the loader, so the intro knows where the centre dish sits
        if (!dead) { measure(); placeHero(); }
        return revealed;
      })
      .then((entrance) => {
        if (dead) return;
        if (reduced.matches) setPaused(true);
        start(claimEntrance(entrance));
      });

    return () => {
      dead = true;
      timer?.kill(); tween?.kill(); intro.revert();
      ro.disconnect(); io.disconnect();
      hero.removeEventListener("pointerdown", down);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerup", up);
      hero.removeEventListener("pointercancel", up);
      window.removeEventListener("keydown", key);
      document.removeEventListener("visibilitychange", visibility);
      reduced.removeEventListener("change", motion);
      document.documentElement.style.removeProperty("--hero-bg");
      api.current = null;
    };
  }, []);

  const step = (dir: number) => { setManual(true); api.current?.go(dir); };
  return (
    <>
      <ul className="plates" ref={list}>
        {items.map((p, i) => (
          <li key={p.id} className="plate" aria-hidden={i !== active} style={{ "--ratio": `${p.width} / ${p.height}` } as React.CSSProperties}>
            {/* eslint-disable @next/next/no-img-element -- pre-sized WebP cutouts */}
            <img className="plate-shadow" src={p.shadow} alt="" draggable={false} />
            <img
              className="plate-body" src={p.image} srcSet={`${p.imageSmall} 640w, ${p.image} ${p.width}w`}
              sizes="(max-width: 600px) 100vw, 50vw" width={p.width} height={p.height}
              alt={p.alt} draggable={false} fetchPriority={i < 2 || i === N - 1 ? "high" : "low"}
            />
            {/* eslint-enable @next/next/no-img-element */}
          </li>
        ))}
      </ul>
      <button type="button" className="ctl ctl-prev" aria-label="Previous dish" onClick={() => step(-1)}>
        <span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden><path d="M10 3 5 8l5 5" /></svg></span>
      </button>
      <button type="button" className="ctl ctl-next" aria-label="Next dish" onClick={() => step(1)}>
        <span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden><path d="m6 3 5 5-5 5" /></svg></span>
      </button>
      <button type="button" className="ctl ctl-pause" aria-label={paused ? "Resume rotation" : "Pause rotation"} onClick={() => api.current?.setPaused(!paused)}>
        <span><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden>{paused ? <path d="M4 2v12l10-6z" /> : <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" />}</svg></span>
      </button>
      {/* Announce only dishes the visitor chose, not every automatic turn */}
      <p className="sr-only" aria-live="polite">{manual ? items[active].name : ""}</p>
    </>
  );
}
