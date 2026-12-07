"use client";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { gsap, ScrollTrigger, useMotion } from "@/lib/gsap";
import { scrollToY } from "@/components/layout/SmoothScroll";
import { content } from "@/data/content";
import { foodSizes, moods, plate, plateSizes } from "@/data/featured";

/** MOOD's outline box in font units (font size 100), until the real font has been measured */
const GUESS = { x: -1, y: -72, w: 300, h: 74 };
const LAST = moods.length - 1;
const HOLD = 0.5, MOVE = 1, END = 1; // the pinned scroll, in timeline units: a hold at each mood, a longer one after the last
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (k: number) => { const t = clamp(k); return t * t * (3 - 2 * t); };

/**
 * WHAT'S YOUR MOOD. An outlined MOOD as wide as the page, a black line under it and the four moods
 * under the line. Once half the section is on screen a black plate rolls in from the left along the
 * line and stops over BREW MOOD; then the section holds still while the scroll rolls the same plate
 * on to BRUNCH, SUGAR and SNACK, the food on it changing on the way. It rolls without slipping: it
 * turns by exactly the distance it travels over its own radius, its bottom always on the line.
 * Scrolling back rolls it back. The moods are buttons that scroll to their place on the plate's way.
 * With reduced motion nothing rolls: the plate stands over the mood that was chosen.
 *
 * Everything that moves while scrolling is set directly on the elements (transforms and clip paths);
 * nothing re-renders. Moods and products: data/featured.ts. `names`: the menu name of each mood's
 * dish, for the buttons' labels (passed in by the server, so the menu data stays out of this script).
 */
export default function Mood({ names }: { names: string[] }) {
  const c = content.mood;
  const [box, setBox] = useState(GUESS);
  const word = useRef<SVGTextElement>(null);
  const go = useRef<(k: number) => void>(() => {});

  // MOOD fits the width exactly: its letters are measured in the brand font, again whenever a
  // font finishes loading (the font arrives after the page)
  useLayoutEffect(() => {
    const measure = () => {
      const t = word.current;
      const ctx = document.createElement("canvas").getContext("2d");
      if (!t || !ctx) return;
      const cs = getComputedStyle(t);
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} 100px ${cs.fontFamily}`;
      const m = ctx.measureText(c.word);
      const pad = 1;
      const next = { x: -m.actualBoundingBoxLeft - pad, y: -m.actualBoundingBoxAscent - pad, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight + 2 * pad, h: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent + 2 * pad };
      setBox((b) => (Math.abs(b.w - next.w) < 0.01 && Math.abs(b.h - next.h) < 0.01 ? b : next));
    };
    document.fonts.ready.then(measure);
    document.fonts.addEventListener("loadingdone", measure);
    return () => document.fonts.removeEventListener("loadingdone", measure);
  }, [c.word]);

  const ref = useMotion<HTMLElement>((root, { reduced, wide }) => {
    const stage = root.querySelector<HTMLElement>(".mood-stage")!;
    const plateEl = root.querySelector<HTMLElement>(".mood-plate")!;
    const disc = root.querySelector<HTMLElement>(".mood-disc")!;
    const track = root.querySelector<HTMLElement>(".mood-track")!;
    const foods = Array.from(root.querySelectorAll<HTMLElement>(".mood-food"));
    const labels = Array.from(root.querySelectorAll<HTMLButtonElement>(".mood-labels button"));

    // The pictures load lazily, well before the section arrives; once it is a screen away they are
    // decoded too, so no change of food waits for one
    const near = new IntersectionObserver((seen) => {
      if (!seen.some((e) => e.isIntersecting)) return;
      near.disconnect();
      root.querySelectorAll("img").forEach((img) => { img.decode?.().catch(() => {}); });
    }, { rootMargin: "100% 0px" });
    near.observe(root);

    // Where things are, from the page itself: the centre of each mood's name, the line's top edge
    // and the plate's size. Measured again whenever the layout changes.
    const geo = { c: [] as number[], d: 0, line: 0 };
    const measure = () => {
      geo.d = plateEl.offsetWidth;
      geo.c = labels.map((b) => b.offsetLeft + b.offsetWidth / 2);
      geo.line = track.offsetTop;
    };

    // u: where the plate is. -1 = out of sight on the left, 0 = over BREW ... 3 = over SNACK
    let u = reduced ? 0 : -1, active = -1;
    const enter = { e: 0 }, ride = { u: 0 };
    const render = () => {
      const { c: cx, d } = geo;
      if (!cx.length || !d) return;
      const r = d / 2;
      // The plate's centre: in from beyond the left edge, then from one mood's centre to the next
      const x = u <= 0 ? cx[0] + u * (cx[0] + d * 0.6) : (() => { const k = Math.min(Math.floor(u), LAST - 1), t = u - k; return cx[k] + (cx[k + 1] - cx[k]) * t; })();
      // Rolling without slipping: turned by the distance travelled over the radius, clockwise to the right
      const deg = ((x - cx[0]) / r) * (180 / Math.PI);
      plateEl.style.transform = `translate3d(${(x - r).toFixed(2)}px, ${(geo.line - d).toFixed(2)}px, 0)`;
      disc.style.transform = `rotate(${deg.toFixed(3)}deg)`;
      // The food: between two moods the one on the plate closes away to its centre, then the next
      // opens out from it, so the two are never seen through each other; the plate's rim never changes
      const k0 = u <= 0 ? 0 : Math.min(Math.floor(u), LAST - 1), t = u <= 0 ? 0 : u - k0;
      foods.forEach((f, k) => {
        const v = k === k0 ? 1 - smooth((t - 0.1) / 0.35) : k === k0 + 1 ? smooth((t - 0.55) / 0.35) : 0;
        f.style.clipPath = `circle(${(v * 72).toFixed(2)}% at 50% 50%)`;
        f.style.opacity = (Math.min(1, v * 1.5)).toFixed(3);
        // each food turns with the plate, set so that it is upright when the plate rests at its mood
        const upright = ((cx[k] - cx[0]) / r) * (180 / Math.PI);
        f.style.transform = `rotate(${(-upright).toFixed(3)}deg) scale(${(0.88 + 0.12 * v).toFixed(4)})`;
      });
      // The mood the plate is over (or nearest) reads a little heavier
      const now = u < -0.5 ? -1 : Math.round(clamp(u, 0, LAST));
      if (now !== active) {
        active = now;
        labels.forEach((b, k) => b.setAttribute("aria-current", String(k === now)));
      }
    };
    const place = () => { u = reduced ? u : enter.e - 1 + ride.u; render(); };

    measure();
    render();
    const ro = new ResizeObserver(() => { measure(); render(); });
    ro.observe(stage);
    ro.observe(root.querySelector(".mood-h")!); // MOOD grows when the brand font arrives, moving the line
    ro.observe(root.querySelector(".mood-labels")!);

    if (reduced) {
      // Nothing rolls: a mood's name puts its food on the plate, standing over it
      go.current = (k) => { u = k; render(); };
      return () => { ro.disconnect(); near.disconnect(); go.current = () => {}; };
    }

    // In: once about half the section is on screen the plate rolls in and comes to rest over BREW
    // (geometry from the section itself), backwards on the way back up
    const inTween = gsap.to(enter, {
      e: 1, ease: "power2.out", onUpdate: place,
      scrollTrigger: { trigger: root, start: "top 50%", end: "top 8%", scrub: 0.6, invalidateOnRefresh: true },
    });

    // Then the section holds still while the plate rolls on from mood to mood, resting at each
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      onUpdate: place,
      scrollTrigger: { trigger: root, start: "top top", end: () => `+=${window.innerHeight * (wide ? 3.2 : 2.6)}`, pin: stage, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true, onRefresh: () => { measure(); render(); } },
    });
    const at: number[] = []; // the middle of each mood's rest, in timeline time
    at.push(HOLD / 2);
    tl.to(ride, { u: 0, duration: HOLD });
    for (let k = 1; k <= LAST; k++) {
      tl.to(ride, { u: k, duration: MOVE, ease: "sine.inOut" });
      at.push(tl.duration() + HOLD / 2);
      tl.to(ride, { u: k, duration: k === LAST ? HOLD + END : HOLD });
    }
    const st = tl.scrollTrigger!;

    // A mood's name scrolls the page to where the plate rests over it (the page, not away from it)
    go.current = (k) => {
      const y = st.start + (st.end - st.start) * (at[k] / tl.duration());
      scrollToY(Math.round(y), 0.8 + 0.35 * Math.abs(k - clamp(ride.u, 0, LAST)));
    };

    const refont = () => { measure(); render(); };
    document.fonts.addEventListener("loadingdone", refont);
    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      ro.disconnect(); near.disconnect();
      document.fonts.removeEventListener("loadingdone", refont);
      inTween.scrollTrigger?.kill(); inTween.kill();
      go.current = () => {};
      [plateEl, disc, ...foods].forEach((el) => { el.style.transform = ""; el.style.clipPath = ""; el.style.opacity = ""; });
      labels.forEach((b) => b.removeAttribute("aria-current"));
    };
  });

  const vb = `${box.x} ${box.y} ${box.w} ${box.h}`;
  return (
    <section className="mood" ref={ref} aria-labelledby="mood-h">
      <div className="mood-stage">
        <h2 id="mood-h" className="mood-h">
          <span className="mood-lead">{c.lead}</span>
          <svg className="mood-word" viewBox={vb} role="img" aria-label={c.word}>
            <text ref={word} className="mood-line">{c.word}</text>
          </svg>
        </h2>
        <div className="mood-gap" aria-hidden="true" />
        <div className="mood-track" aria-hidden="true" />
        <div className="mood-labels" role="group" aria-label="Moods">
          {moods.map((m, k) => (
            <button key={m.id} type="button" aria-label={`${m.label}: ${names[k]}`} onClick={() => go.current(k)}>
              {m.label}
            </button>
          ))}
        </div>
        <div className="mood-plate" aria-hidden="true">
          <div className="mood-shadow" />
          <div className="mood-disc">
            {/* eslint-disable-next-line @next/next/no-img-element -- the supplied plate, at its own pixels */}
            <img src={plate.src} srcSet={plate.srcSet} sizes={plateSizes} width={plate.width} height={plate.height} alt="" loading="lazy" decoding="async" draggable={false} />
            {moods.map((m) => (
              <div key={m.id} className="mood-food" style={{ "--fit": m.fit } as CSSProperties}>
                {/* eslint-disable-next-line @next/next/no-img-element -- cut-out product photos, all needed at once */}
                <img src={m.image} srcSet={`${m.small} ${m.smallW}w, ${m.image} ${m.width}w`} sizes={foodSizes} width={m.width} height={m.height} alt="" loading="lazy" decoding="async" draggable={false} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
