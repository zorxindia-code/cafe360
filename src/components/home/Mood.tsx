"use client";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { gsap, ScrollTrigger, screenHeight, useMotion } from "@/lib/gsap";
import { scrollToY } from "@/components/layout/SmoothScroll";
import { content } from "@/data/content";
import { foodSizes, moods, plate, plateSizes } from "@/data/featured";

/** MOOD's outline box in font units (font size 100), until the real font has been measured */
const GUESS = { x: -1, y: -72, w: 300, h: 74 };
/**
 * The two-row MOOD (MO over OD) of portrait screens: each letter placed on its own, so both rows are
 * exactly as wide as the wider pair's ink, the narrower pair taking the difference as space between
 * its two letters (never by stretching them). Font units at size 100; measured again once the brand
 * font is in. `x`: each letter's position; `w`, `y`, `h`: the shared box.
 */
const ROWS_GUESS = { w: 134.8, y: -69.9, h: 71.7, x: [[-6.6, 72.5], [-5.5, 73.8]] };
const ROWS = ["MO", "OD"];
/** The two-row layout: whenever the screen is no wider than it is tall (site.css uses the same query) */
const TWO_ROWS = "(max-aspect-ratio: 1/1)";
const LAST = moods.length - 1;
const HOLD = 0.5, MOVE = 1, END = 1; // the pinned scroll, in timeline units: a hold at each mood, a longer one after the last
const DROP = 1.5; // two rows: the move from BRUNCH out on the right and in again on the left to SUGAR, which is longer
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
 * On portrait screens MOOD is set in two rows, MO over OD, each with its own line, BREW and BRUNCH
 * under the first and SUGAR and SNACK under the second. The plate rolls left to right along the first
 * line, through BREW and BRUNCH and on out of the screen on the right; only once it is wholly out of
 * sight is it moved to beyond the left edge of the second line, from where it rolls in again, through
 * SUGAR to SNACK. It is only ever seen rolling to the right (to the left when scrolling back).
 *
 * Everything that moves while scrolling is set directly on the elements (transforms and clip paths);
 * nothing re-renders. Moods and products: data/featured.ts. `names`: the menu name of each mood's
 * dish, for the buttons' labels (passed in by the server, so the menu data stays out of this script).
 */
export default function Mood({ names }: { names: string[] }) {
  const c = content.mood;
  const [box, setBox] = useState(GUESS);
  const [rows, setRows] = useState(ROWS_GUESS);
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
      // The two rows: the wider pair's ink sets the width; in each row the first letter's ink starts
      // at 0 and the second's ends at the width; one box tall enough for every letter. The ink's
      // sides are found in the pixels of the letters drawn on a canvas, because Safari reports the
      // advance (side bearings included) as the ink's sides; measureText if that cannot be read.
      const sides = (s: string) => {
        try {
          const cv = document.createElement("canvas"), k = 2, ox = 80, oy = 180; // drawn at 200px
          cv.width = 760; cv.height = 240;
          const g = cv.getContext("2d", { willReadFrequently: true });
          if (!g) return null;
          g.font = `${cs.fontStyle} ${cs.fontWeight} ${100 * k}px ${cs.fontFamily}`;
          g.fillText(s, ox, oy);
          const px = g.getImageData(0, 0, cv.width, cv.height).data;
          let lo = cv.width, hi = -1;
          for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (px[(y * cv.width + x) * 4 + 3] > 100) { if (x < lo) lo = x; if (x > hi) hi = x; }
          return hi < 0 ? null : { l: (ox - lo) / k, r: (hi + 1 - ox) / k };
        } catch { return null; }
      };
      const ink = (s: string) => { const k = ctx.measureText(s); return { l: k.actualBoundingBoxLeft, r: k.actualBoundingBoxRight, a: k.actualBoundingBoxAscent, d: k.actualBoundingBoxDescent, ...sides(s) }; };
      const pairs = ROWS.map((p) => ({ all: ink(p), first: ink(p[0]), second: ink(p[1]) }));
      const w = Math.max(...pairs.map((p) => p.all.l + p.all.r));
      const a = Math.max(...pairs.map((p) => p.all.a)), d = Math.max(...pairs.map((p) => p.all.d));
      const rowsNext = { w: w + 2 * pad, y: -a - pad, h: a + d + 2 * pad, x: pairs.map((p) => [p.first.l, w - p.second.r]) };
      setRows((r) => (JSON.stringify(r) === JSON.stringify(rowsNext) ? r : rowsNext));
    };
    document.fonts.ready.then(measure);
    document.fonts.addEventListener("loadingdone", measure);
    return () => document.fonts.removeEventListener("loadingdone", measure);
  }, [c.word]);

  const ref = useMotion<HTMLElement>((root, { reduced, wide, two }) => {
    const stage = root.querySelector<HTMLElement>(".mood-stage")!;
    const plateEl = root.querySelector<HTMLElement>(".mood-plate")!;
    const disc = root.querySelector<HTMLElement>(".mood-disc")!;
    const track = root.querySelector<HTMLElement>(".mood-track")!;
    const track2 = root.querySelector<HTMLElement>(".mood-track-2")!;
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

    // Where things are, from the page itself: the centre of each mood's name, the top edge of the
    // line it sits under (one line, or one per row) and the plate's size. Measured again whenever
    // the layout changes.
    const geo = { c: [] as number[], d: 0, line: [] as number[], w: 0 };
    const measure = () => {
      geo.w = stage.offsetWidth;
      geo.d = plateEl.offsetWidth;
      geo.c = labels.map((b) => b.offsetLeft + b.offsetWidth / 2);
      geo.line = labels.map((_, k) => (two && k >= 2 ? track2 : track).offsetTop);
    };

    // u: where the plate is. -1 = out of sight on the left, 0 = over BREW ... 3 = over SNACK
    let u = reduced ? 0 : -1, active = -1;
    const enter = { e: 0 }, ride = { u: 0 };
    const render = () => {
      const { c: cx, d } = geo;
      if (!cx.length || !d) return;
      const r = d / 2;
      // The plate's centre: in from beyond the left edge along the first line, then from one mood's
      // place to the next along its line. `out`: past an edge by this much, the plate (and its
      // shadow) is wholly out of sight.
      const out = d * 0.6;
      const k1 = u <= 0 ? 0 : Math.min(Math.floor(u), LAST - 1), t1 = u <= 0 ? 0 : u - k1;
      let x = u <= 0 ? cx[0] + u * (cx[0] + out) : cx[k1] + (cx[k1 + 1] - cx[k1]) * t1;
      let y = u <= 0 ? geo.line[0] : geo.line[k1] + (geo.line[k1 + 1] - geo.line[k1]) * t1;
      if (two && k1 === 1 && u > 1) {
        // Two rows, BRUNCH to SUGAR: on to the right along the first line until out of sight, then,
        // out of sight, over to beyond the left edge of the second line and in along it. One eased
        // move over both stretches (in proportion to their lengths), so its speed never jumps.
        const a = geo.w + out - cx[1], b = cx[2] + out, s = t1 * (a + b);
        x = s < a ? cx[1] + s : -out + (s - a);
        y = s < a ? geo.line[1] : geo.line[2];
      }
      // Rolling without slipping: turned by the distance travelled sideways over the radius,
      // clockwise going right (and back again going left). (With two rows SUGAR and SNACK stand under
      // BREW and BRUNCH, so the second line's turns match the first's.)
      const deg = ((x - cx[0]) / r) * (180 / Math.PI);
      plateEl.style.transform = `translate3d(${(x - r).toFixed(2)}px, ${(y - d).toFixed(2)}px, 0)`;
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
    ro.observe(root.querySelector(".mood-row-2")!); // the second row's line moves with it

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

    // Then the section holds still while the plate rolls on from mood to mood, resting at each. With
    // two rows the move from the first row to the second takes longer, and the scroll grows by just that much.
    const drop = two ? DROP : MOVE;
    const base = HOLD + LAST * (MOVE + HOLD) + END;
    const length = (wide && !two ? 3.2 : 2.6) * (base - MOVE + drop) / base;
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      onUpdate: place,
      scrollTrigger: { trigger: root, start: "top top", end: () => `+=${screenHeight() * length}`, pin: stage, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true, onRefresh: () => { measure(); render(); } },
    });
    const at: number[] = []; // the middle of each mood's rest, in timeline time
    at.push(HOLD / 2);
    tl.to(ride, { u: 0, duration: HOLD });
    for (let k = 1; k <= LAST; k++) {
      tl.to(ride, { u: k, duration: two && k === 2 ? drop : MOVE, ease: "sine.inOut" });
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
  }, { two: TWO_ROWS });

  const vb = `${box.x} ${box.y} ${box.w} ${box.h}`;
  const rvb = `-1 ${rows.y} ${rows.w} ${rows.h}`;
  return (
    <section className="mood" ref={ref} aria-labelledby="mood-h">
      <div className="mood-stage">
        <h2 id="mood-h" className="mood-h">
          <span className="mood-lead">{c.lead}</span>
          <svg className="mood-word" viewBox={vb} role="img" aria-label={c.word}>
            <text ref={word} className="mood-line">{c.word}</text>
          </svg>
          <svg className="mood-row" viewBox={rvb} role="img" aria-label={c.word}>
            <text className="mood-line" x={rows.x[0][0]}>{ROWS[0][0]}</text>
            <text className="mood-line" x={rows.x[0][1]}>{ROWS[0][1]}</text>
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
        <svg className="mood-row mood-row-2" viewBox={rvb} aria-hidden="true">
          <text className="mood-line" x={rows.x[1][0]}>{ROWS[1][0]}</text>
          <text className="mood-line" x={rows.x[1][1]}>{ROWS[1][1]}</text>
        </svg>
        <div className="mood-gap mood-gap-2" aria-hidden="true" />
        <div className="mood-track mood-track-2" aria-hidden="true" />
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
