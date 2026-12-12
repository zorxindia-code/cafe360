"use client";
import { useEffect, useRef } from "react";
import { gsap, screenHeight, useMotion } from "@/lib/gsap";
import { content, valueIcons } from "@/data/content";
import { zeroHover } from "@/lib/zero-hover";
import { ICON_H, ICON_W, ZeroPhoto } from "@/components/brand/ZeroIcon";

/**
 * The supplied CAFE360 icons, used as they are. Work, pet and diet are 378 x 525; community is the same
 * artwork at 1000 x 1389. All four have the same outline, so stacked in one 378:525 box they line up exactly.
 */
const icons = [valueIcons.work, valueIcons.pet, valueIcons.diet, valueIcons.community];

const OUT = 110; // how far a word travels to leave its mask, in % of its own height
const LIFT = 10; // how far a description travels as it changes, in px
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (k: number) => 0.5 - Math.cos(Math.PI * k) / 2;

/**
 * WE ARE ... FRIENDLY. The section holds still while the page scrolls through it. The changing word
 * (WORK, PET, DIET, COMMUNITY) is masked: scrolling down, the current word slides down out of the mask while the
 * next arrives from above it; scrolling up plays the same movement backwards. The icon changes in
 * step (the next one uncovered from the top) and the description changes with a small fade. WE ARE
 * and FRIENDLY never move. All four values, with their descriptions, are in the page's HTML.
 * With reduced motion the values change in place as the page scrolls, without movement.
 */
export default function WeAre() {
  const { lead, tail, values } = content.weAre;
  const stage = useRef<HTMLDivElement>(null);
  const hover = useRef<ReturnType<typeof zeroHover> | null>(null);

  // The icon takes the height of the text block (from the top of the capitals of WE ARE to the last
  // line of the description), so their top and bottom edges meet whatever the screen and the number of
  // lines. The text block's own height never depends on the icon, so this settles in one step.
  // The description keeps the width it had with three values: at least as wide as FRIENDLY (--tw),
  // never stretched to the longer COMMUNITY.
  // Phones lay the description out under both, and keep the icon at its own size.
  useEffect(() => {
    const el = stage.current, copy = el?.querySelector<HTMLElement>(".weare-copy");
    if (!el || !copy) return;
    let frame = 0;
    const fit = () => {
      if (getComputedStyle(copy).display === "contents") { el.style.removeProperty("--ih"); el.style.removeProperty("--tw"); return; }
      const text = copy.querySelector<HTMLElement>(".weare-text")!, descs = copy.querySelector<HTMLElement>(".weare-descs")!;
      const tail = document.createRange();
      tail.selectNodeContents(text.lastElementChild!);
      // Set a frame later: resizing the observed description inside this callback would be a loop
      const tw = `${Math.ceil(tail.getBoundingClientRect().width)}px`;
      if (el.style.getPropertyValue("--tw") !== tw) { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => el.style.setProperty("--tw", tw)); }
      const m = getComputedStyle(descs);
      const h = text.offsetHeight + parseFloat(getComputedStyle(text).marginTop) + parseFloat(m.marginTop) + descs.offsetHeight + parseFloat(m.marginBottom);
      el.style.setProperty("--ih", `${h.toFixed(2)}px`);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(copy.querySelector(".weare-text")!);
    ro.observe(copy.querySelector(".weare-descs")!);
    window.addEventListener("resize", fit);
    return () => { cancelAnimationFrame(frame); ro.disconnect(); window.removeEventListener("resize", fit); el.style.removeProperty("--ih"); el.style.removeProperty("--tw"); };
  }, []);
  // The icon as a photo window (ZeroIcon): each value opens its own photo, only while it is showing
  // (see render below). Scrolling to another value closes the window; if the pointer is still resting
  // on the icon, the new value's photo then opens by itself.
  useEffect(() => {
    const icon = stage.current?.querySelector<HTMLElement>(".weare-icon");
    if (!icon) return;
    const h = zeroHover(icon, () => !!icon.dataset.v);
    hover.current = h;
    return () => { hover.current = null; h.destroy(); };
  }, []);

  const ref = useMotion<HTMLElement>((root, { reduced, wide }) => {
    const words = Array.from(root.querySelectorAll<HTMLElement>(".weare-w"));
    const texts = Array.from(root.querySelectorAll<HTMLElement>(".weare-desc"));
    const imgs = Array.from(root.querySelectorAll<HTMLElement>(".weare-img"));
    const icon = root.querySelector<HTMLElement>(".weare-icon")!;
    const last = values.length - 1;

    // p: 0 = WORK, 1 = PET, 2 = DIET, 3 = COMMUNITY; in between, part way through a change
    const render = (p: number) => {
      // The value the icon shows, or none while it changes. A change closes the photo window.
      const v = Math.abs(p - Math.round(p)) < 0.02 ? String(Math.round(p)) : "";
      if (icon.dataset.v !== v) { icon.dataset.v = v; if (hover.current) hover.current.reset(); else icon.classList.remove("is-open"); }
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

    // Held in place: hold, change, hold, change, ... hold. One timeline drives icon, word and text.
    // Each change takes the same scroll as it did with three values: the length grows with the count.
    const span = (0.3 + 1.3 * last) / 2.9;
    const state = { p: 0 };
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: root, start: "top top", end: () => `+=${screenHeight() * (wide ? 1.6 : 1.1) * span}`, pin: root.querySelector(".weare-stage"), scrub: reduced ? true : 0.6, anticipatePin: 1, invalidateOnRefresh: true },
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
      <div className="weare-stage" ref={stage}>
        <span className="weare-icon" data-v="0" aria-hidden="true">
          {icons.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element -- the supplied artwork, shown at its own pixels
            <img key={src} className="weare-img" src={src} width={ICON_W} height={ICON_H} alt="" loading="lazy" decoding="async" draggable={false} />
          ))}
          {values.map((v, k) => <ZeroPhoto key={v.word} photo={v.photo} k={k} />)}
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
