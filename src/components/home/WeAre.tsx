"use client";
import { gsap, ScrollTrigger, useMotion } from "@/lib/gsap";
import { content } from "@/data/content";

/**
 * The supplied CAFE360 icons, used as they are. All three are 378 x 525 with the same outline at the
 * same pixels, so stacked in one box they line up exactly.
 */
const icons = ["/images/brand-values/work-friendly.png", "/images/brand-values/pet-friendly.png", "/images/brand-values/diet-friendly.png"];
const ICON_W = 378, ICON_H = 525;

const LAG = 0.7; // how far behind the top row the bottom one turns (a share of the change)
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (k: number) => 0.5 - Math.cos(Math.PI * k) / 2;

/**
 * WE ARE ... FRIENDLY. The section holds still while the page scrolls through it. The changing
 * word (WORK, PET, DIET) twists like a ribbon round its upright axis, row after row from the top,
 * the old word on the front and the new one on the back, as After Effects' CC Twister does
 * (drawn on a canvas a pixel row at a time); the
 * icon changes in step, the next one uncovered from the top. WE ARE and FRIENDLY never move.
 * Scrolling back plays it backwards. With reduced motion the three values stand side by side.
 */
export default function WeAre() {
  const c = content.weAre;
  const words = c.words;
  const ref = useMotion<HTMLElement>((root, { reduced, wide }) => {
    if (reduced) return;
    const box = root.querySelector<HTMLElement>(".weare-word")!;
    const still = Array.from(box.querySelectorAll<HTMLElement>(".weare-still-word"));
    const twist = box.querySelector<HTMLElement>(".weare-twist")!;
    const imgs = Array.from(root.querySelectorAll<HTMLElement>(".weare-stage .weare-img"));
    const last = words.length - 1;
    const canvas = document.createElement("canvas");
    twist.replaceChildren(canvas);
    const ctx = canvas.getContext("2d")!;
    const faces = [document.createElement("canvas"), document.createElement("canvas")];
    let size = { w: 0, h: 0, dpr: 1, base: 0 };
    let pair = -1; // the change the two faces are drawn for
    let p = 0; // 0 = WORK, 1 = PET, 2 = DIET; in between, part way through a change

    // A word drawn exactly where the page's own text sits: same font, size, spacing and baseline
    const paint = (face: HTMLCanvasElement, word: string) => {
      const { w, h, dpr } = size;
      face.width = canvas.width; face.height = canvas.height;
      const c = face.getContext("2d")!;
      const cs = getComputedStyle(still[0]);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      if ("letterSpacing" in c) (c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = cs.letterSpacing;
      c.fillStyle = cs.color;
      c.textBaseline = "alphabetic";
      c.fillText(word, 0, size.base);
    };

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      // Where the page puts the baseline: a zero-height mark sitting on it, measured, then removed
      const mark = document.createElement("span");
      mark.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
      still[0].appendChild(mark);
      const base = mark.getBoundingClientRect().top - box.getBoundingClientRect().top;
      mark.remove();
      size = { w: box.offsetWidth, h: box.offsetHeight, dpr, base };
      canvas.width = Math.round(size.w * dpr); canvas.height = Math.round(size.h * dpr);
      canvas.style.width = `${size.w}px`; canvas.style.height = `${size.h}px`;
      pair = -1;
    };

    const render = () => {
      const s = Math.min(Math.floor(p), last - 1), t = p - s;
      const settled = t < 0.0005 ? s : t > 0.9995 ? s + 1 : -1;
      // At rest: the page's own text, perfectly flat and sharp
      still.forEach((el, k) => { el.style.visibility = k === settled ? "visible" : "hidden"; });
      twist.style.visibility = settled < 0 ? "visible" : "hidden";
      if (settled < 0) {
        if (pair !== s) { paint(faces[0], words[s]); paint(faces[1], words[s + 1]); pair = s; }
        // Every pixel row turns round the upright axis through the middle of the word, a little
        // later than the row above, so the word twists like a ribbon. Seen head on, a row turned by
        // a is that row narrowed to cos a: the old word until a quarter turn, the new one (its
        // back) after it, slightly shaded as it goes edge on.
        const W = canvas.width, H = canvas.height;
        ctx.clearRect(0, 0, W, H);
        for (let y = 0; y < H; y++) {
          const a = Math.PI * ease(clamp(t * (1 + LAG) - (LAG * y) / (H - 1)));
          const cos = Math.cos(a), k = Math.abs(cos);
          if (k < 0.004) continue;
          ctx.globalAlpha = 0.5 + 0.5 * k;
          ctx.drawImage(faces[cos >= 0 ? 0 : 1], 0, y, W, 1, (W * (1 - k)) / 2, y, W * k, 1);
        }
        ctx.globalAlpha = 1;
      }
      // The icons change with the word: the next one is uncovered from the top while the one before
      // is cut away by the same amount, so only one icon is ever showing at any height (the
      // outlines are the same pixels, so the meeting line cannot be seen)
      const shown = (k: number) => (k <= 0 ? 1 : ease(clamp(p - (k - 1))));
      imgs.forEach((img, k) => {
        const top = k < last ? shown(k + 1) : 0, bottom = 1 - shown(k);
        img.style.clipPath = `inset(${(top * 100).toFixed(3)}% 0 ${(bottom * 100).toFixed(3)}% 0)`;
      });
    };

    build();
    render();
    const ro = new ResizeObserver(() => { build(); render(); });
    ro.observe(box);
    const refont = () => { pair = -1; render(); }; // the brand font arrives after the page
    document.fonts.addEventListener("loadingdone", refont);

    // Held in place: hold, change, hold, change, hold
    const state = { p: 0 };
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: root, start: "top top", end: () => `+=${window.innerHeight * (wide ? 1.6 : 1.1)}`, pin: root.querySelector(".weare-stage"), scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true },
      onUpdate: () => { p = state.p; render(); },
    });
    tl.to(state, { p: 0, duration: 0.3 });
    for (let k = 1; k <= last; k++) tl.to(state, { p: k, duration: 1 }).to(state, { p: k, duration: 0.3 });
    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      ro.disconnect();
      document.fonts.removeEventListener("loadingdone", refont);
      twist.replaceChildren();
      still.forEach((el) => { el.style.visibility = ""; });
      imgs.forEach((img) => { img.style.clipPath = ""; });
    };
  });

  const icon = (k?: number) => (
    <span className="weare-icon">
      {(k === undefined ? icons : [icons[k]]).map((src) => (
        // eslint-disable-next-line @next/next/no-img-element -- the supplied artwork, shown at its own pixels
        <img key={src} className="weare-img" src={src} width={ICON_W} height={ICON_H} alt="" decoding="async" draggable={false} />
      ))}
    </span>
  );
  return (
    <section className="weare" ref={ref} aria-labelledby="weare-h">
      <h2 id="weare-h" className="sr-only">{`${c.lead} ${words.map((w) => `${w.toLowerCase()} friendly`).join(", ")}`}</h2>
      <div className="weare-stage" aria-hidden="true">
        {icon()}
        <p className="weare-text">
          <span className="weare-lead">{c.lead}</span>
          <span className="weare-word">
            {words.map((w) => <span key={w} className="weare-still-word">{w}</span>)}
            <span className="weare-twist" />
          </span>
          <span>{c.tail}</span>
        </p>
      </div>
      <ul className="weare-still" aria-hidden="true">
        {words.map((w, k) => (
          <li key={w}>{icon(k)}<p className="weare-text"><span className="weare-lead">{c.lead}</span><span>{w}</span><span>{c.tail}</span></p></li>
        ))}
      </ul>
    </section>
  );
}
