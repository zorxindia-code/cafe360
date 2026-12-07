"use client";
import { useEffect, useRef } from "react";
import { gsap, useMotion } from "@/lib/gsap";
import { content } from "@/data/content";
import { ZERO_WINDOW } from "./zero-window";

/**
 * The supplied CAFE360 icons, used as they are. All three are 378 x 525 with the same outline at the
 * same pixels, so stacked in one box they line up exactly.
 */
const icons = ["/images/brand-values/work-friendly.png", "/images/brand-values/pet-friendly.png", "/images/brand-values/diet-friendly.png"];
const ICON_W = 378, ICON_H = 525;
// Traced from the same artwork: the outline's inner edge, drawn over the photo so the black stroke keeps
// its own soft edge. The photo itself is clipped by the zero's inside (#weare-zero, zero-window.ts).
const ZERO_RIM = "/images/brand-values/zero-rim.png";

const OUT = 110; // how far a word travels to leave its mask, in % of its own height
const LIFT = 10; // how far a description travels as it changes, in px
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (k: number) => 0.5 - Math.cos(Math.PI * k) / 2;

/**
 * WE ARE ... FRIENDLY. The section holds still while the page scrolls through it. The changing word
 * (WORK, PET, DIET) is masked: scrolling down, the current word slides down out of the mask while the
 * next arrives from above it; scrolling up plays the same movement backwards. The icon changes in
 * step (the next one uncovered from the top) and the description changes with a small fade. WE ARE
 * and FRIENDLY never move. All three values, with their descriptions, are in the page's HTML.
 * With reduced motion the values change in place as the page scrolls, without movement.
 */
export default function WeAre() {
  const { lead, tail, values } = content.weAre;
  const stage = useRef<HTMLDivElement>(null);

  // The icon takes the height of the text block (from the top of the capitals of WE ARE to the last
  // line of the description), so their top and bottom edges meet whatever the screen and the number of
  // lines. The text block's own height never depends on the icon, so this settles in one step.
  // Phones lay the description out under both, and keep the icon at its own size.
  useEffect(() => {
    const el = stage.current, copy = el?.querySelector<HTMLElement>(".weare-copy");
    if (!el || !copy) return;
    const fit = () => {
      if (getComputedStyle(copy).display === "contents") { el.style.removeProperty("--ih"); return; }
      const text = copy.querySelector<HTMLElement>(".weare-text")!, descs = copy.querySelector<HTMLElement>(".weare-descs")!;
      const m = getComputedStyle(descs);
      const h = text.offsetHeight + parseFloat(getComputedStyle(text).marginTop) + parseFloat(m.marginTop) + descs.offsetHeight + parseFloat(m.marginBottom);
      el.style.setProperty("--ih", `${h.toFixed(2)}px`);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(copy.querySelector(".weare-text")!);
    ro.observe(copy.querySelector(".weare-descs")!);
    window.addEventListener("resize", fit);
    return () => { ro.disconnect(); window.removeEventListener("resize", fit); el.style.removeProperty("--ih"); };
  }, []);
  // The icon as a photo window: hover opens it with a mouse or pen; on touch a tap opens it and the
  // next tap, anywhere, closes it. Only while a value is showing (see render below).
  useEffect(() => {
    const icon = stage.current?.querySelector<HTMLElement>(".weare-icon");
    if (!icon) return;
    let touch = false;
    // Decode the photos as soon as they arrive, so the first wipe has a picture from its first frame
    icon.querySelectorAll<HTMLImageElement>(".weare-window img").forEach((img) => { img.decode().catch(() => {}); });
    const open = (on: boolean) => icon.classList.toggle("is-open", on && !!icon.dataset.v);
    const enter = (e: PointerEvent) => { touch = e.pointerType === "touch"; if (!touch) open(true); };
    const leave = (e: PointerEvent) => { if (e.pointerType !== "touch") open(false); };
    const down = (e: PointerEvent) => { touch = e.pointerType === "touch"; if (!icon.contains(e.target as Node)) open(false); };
    const tap = () => { if (touch) open(!icon.classList.contains("is-open")); };
    icon.addEventListener("pointerenter", enter);
    icon.addEventListener("pointerleave", leave);
    icon.addEventListener("click", tap);
    document.addEventListener("pointerdown", down, true);
    return () => {
      icon.removeEventListener("pointerenter", enter); icon.removeEventListener("pointerleave", leave);
      icon.removeEventListener("click", tap); document.removeEventListener("pointerdown", down, true);
      icon.classList.remove("is-open");
    };
  }, []);

  const ref = useMotion<HTMLElement>((root, { reduced, wide }) => {
    const words = Array.from(root.querySelectorAll<HTMLElement>(".weare-w"));
    const texts = Array.from(root.querySelectorAll<HTMLElement>(".weare-desc"));
    const imgs = Array.from(root.querySelectorAll<HTMLElement>(".weare-img"));
    const icon = root.querySelector<HTMLElement>(".weare-icon")!;
    const last = values.length - 1;

    // p: 0 = WORK, 1 = PET, 2 = DIET; in between, part way through a change
    const render = (p: number) => {
      // The value the icon shows, or none while it changes. A change closes the photo window.
      const v = Math.abs(p - Math.round(p)) < 0.02 ? String(Math.round(p)) : "";
      if (icon.dataset.v !== v) { icon.dataset.v = v; icon.classList.remove("is-open"); }
      const s = Math.min(Math.floor(p), last - 1);
      const raw = clamp(p - s);
      const t = reduced ? (raw < 0.5 ? 0 : 1) : ease(raw);
      words.forEach((el, k) => {
        // before the change: gone below; after it: waiting above
        const y = k === s ? t * OUT : k === s + 1 ? (t - 1) * OUT : k < s ? OUT : -OUT;
        el.style.transform = `translate3d(0, ${y.toFixed(3)}%, 0)`;
      });
      texts.forEach((el, k) => {
        // the old one fades out over the first half, the new one in over the second, both moving down
        const o = k === s ? 1 - clamp(t * 2) : k === s + 1 ? clamp(t * 2 - 1) : 0;
        const y = k === s ? t * LIFT : k === s + 1 ? (t - 1) * LIFT : 0;
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      });
      // The next icon is uncovered from the top while the one before is cut away by the same amount,
      // so only one icon is ever showing at any height (the outlines are the same pixels)
      const shown = (k: number) => (k <= 0 ? 1 : k <= s ? 1 : k === s + 1 ? t : 0);
      imgs.forEach((img, k) => {
        const top = k < last ? shown(k + 1) : 0, bottom = 1 - shown(k);
        img.style.clipPath = `inset(${(top * 100).toFixed(3)}% 0 ${(bottom * 100).toFixed(3)}% 0)`;
      });
    };

    // Held in place: hold, change, hold, change, hold. One timeline drives icon, word and text.
    const state = { p: 0 };
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: root, start: "top top", end: () => `+=${window.innerHeight * (wide ? 1.6 : 1.1)}`, pin: root.querySelector(".weare-stage"), scrub: reduced ? true : 0.6, anticipatePin: 1, invalidateOnRefresh: true },
      onUpdate: () => render(state.p),
    });
    tl.to(state, { p: 0, duration: 0.3 });
    for (let k = 1; k <= last; k++) tl.to(state, { p: k, duration: 1 }).to(state, { p: k, duration: 0.3 });
    render(0);

    return () => {
      [...words, ...texts, ...imgs].forEach((el) => { el.style.transform = ""; el.style.opacity = ""; el.style.clipPath = ""; });
      icon.dataset.v = "0"; icon.classList.remove("is-open");
    };
  });

  return (
    <section className="weare" ref={ref} aria-labelledby="weare-h">
      <h2 id="weare-h" className="sr-only">{`${lead} ${values.map((v) => `${v.word} ${tail}`).join(", ")}`.toLowerCase().replace(/^we/, "We")}</h2>
      <svg className="weare-defs" width="0" height="0" aria-hidden="true" focusable="false">
        <clipPath id="weare-zero" clipPathUnits="objectBoundingBox"><polygon points={ZERO_WINDOW} /></clipPath>
      </svg>
      <div className="weare-stage" ref={stage}>
        <span className="weare-icon" data-v="0" aria-hidden="true">
          {icons.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element -- the supplied artwork, shown at its own pixels
            <img key={src} className="weare-img" src={src} width={ICON_W} height={ICON_H} alt="" loading="lazy" decoding="async" draggable={false} />
          ))}
          {values.map((v, k) => (
            <span key={v.word} className="weare-photo" data-k={k}>
              {/* eslint-disable-next-line @next/next/no-img-element -- fills the window, cropped by object-fit */}
              <span className="weare-window"><img src={v.photo} alt="" loading="lazy" decoding="async" draggable={false} /></span>
              {/* eslint-disable-next-line @next/next/no-img-element -- traced from the artwork */}
              <img className="weare-rim" src={ZERO_RIM} width={ICON_W} height={ICON_H} alt="" loading="lazy" decoding="async" draggable={false} />
            </span>
          ))}
        </span>
        <div className="weare-copy">
          {/* The picture of the heading; the words themselves are read from the list below */}
          <p className="weare-text" aria-hidden="true">
            <span className="weare-lead">{lead}</span>
            <span className="weare-word">{values.map((v) => <span key={v.word} className="weare-w">{v.word}</span>)}</span>
            <span>{tail}</span>
          </p>
          <ul className="weare-descs">
            {values.map((v) => (
              <li key={v.word} className="weare-desc">
                <h3 className="sr-only">{`We are ${v.word.toLowerCase()} ${tail.toLowerCase()}`}</h3>
                <p>{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
