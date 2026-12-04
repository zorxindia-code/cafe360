"use client";
import { gsap, useMotion } from "@/lib/gsap";
import { palette } from "@/lib/palette";
import { content } from "@/data/content";

/* The layers are cut from one photo of the salmon toast, so they always line up. */
const parts = [
  { id: "greens", x: 30, y: -46, r: 24 },
  { id: "avocado", x: -52, y: -20, r: -40 },
  { id: "toast", x: -14, y: 58, r: -14 },
  { id: "tomato", x: 44, y: 40, r: 60 },
];
const tone = (name: string) => palette.find((p) => p.name === name)!.hex;
const src = (n: string) => `/images/stages/${n}.webp`;
/* eslint-disable @next/next/no-img-element */
const layer = (n: string, cls = "") => <img key={n} className={`s-layer ${cls}`} data-part={n} src={src(n)} width={975} height={908} alt="" loading="lazy" />;

export default function Stages() {
  const c = content.stages;
  const ref = useMotion<HTMLElement>((root, { reduced, wide }) => {
    if (reduced) return;
    const $ = (s: string) => root.querySelector<HTMLElement>(s)!;
    const travel = () => (wide ? root.clientWidth * 0.28 : root.clientWidth * 0.14);
    const steps = Array.from(root.querySelectorAll<HTMLElement>(".s-step"));
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: $(".stage-pin"), start: "top top", end: () => `+=${window.innerHeight * (wide ? 2.2 : 1.8)}`, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true },
    });
    gsap.set(root.querySelectorAll(".s-food"), { autoAlpha: 0 });
    const show = (i: number, at: number) => steps.forEach((el, k) => {
      tl.to(el, { opacity: k === i ? 1 : wide ? 0.64 : 0, duration: 0.18 }, at);
      tl.to(el.querySelector(".s-title"), { scale: k === i ? 1 : 0.62, duration: 0.18 }, at);
    });
    // 0–1 is stage one, 1–2 stage two, 2–3 stage three
    tl.fromTo($(".s-plate"), { x: () => -travel(), rotate: -14 }, { x: 0, rotate: 0, duration: 1, ease: "power1.inOut" }, 0.25)
      .to($(".s-plate"), { x: () => travel(), rotate: 10, duration: 0.9, ease: "power1.inOut" }, 1.85)
      .fromTo($(".s-bar"), { scaleX: 0.02 }, { scaleX: 1, duration: 2.75 }, 0)
      .to($(".stage-pin"), { backgroundColor: tone("Butter Yellow"), duration: 0.7 }, 0.6)
      .to($(".stage-pin"), { backgroundColor: tone("Sage Green"), duration: 0.7 }, 2);
    steps.forEach((el, k) => {
      gsap.set(el, { opacity: k === 0 ? 1 : wide ? 0.64 : 0 });
      gsap.set(el.querySelector(".s-title"), { scale: k === 0 ? 1 : 0.62 });
    });
    show(1, 0.9);
    show(2, 2.05);
    parts.forEach((p, i) => {
      const el = $(`.s-food[data-part=${p.id}]`), at = 0.85 + i * 0.22;
      tl.to(el, { autoAlpha: 1, duration: 0.06 }, at)
        .fromTo(el, { xPercent: p.x, yPercent: p.y, rotate: p.r }, { xPercent: 0, yPercent: 0, rotate: 0, duration: 0.42, ease: "power2.out" }, at);
    });
    tl.to($(".s-food[data-part=finished]"), { autoAlpha: 1, duration: 0.2 }, 2.05)
      .to($(".s-grow"), { scale: 1.03, duration: 0.6, ease: "power1.out" }, 2.1)
      .to({}, { duration: 0.2 }, 2.8);
  });
  return (
    <section className="stages" ref={ref} aria-labelledby="stages-h">
      <div className="stage-pin">
        <div className="stage-head wrap">
          <p className="label">{c.label}</p>
          <h2 id="stages-h" className="display h-lg">{c.heading.map((l) => <span key={l}>{l} </span>)}</h2>
        </div>
        <div className="stage-scene" aria-hidden>
          <div className="s-plate"><div className="s-grow">
            {layer("plate")}{parts.map((p) => layer(p.id, "s-food"))}{layer("finished", "s-food")}
          </div></div>
        </div>
        <div className="stage-foot wrap">
          <div className="s-line" aria-hidden><div className="s-bar" /></div>
          <ol className="s-steps">
            {c.steps.map((s, i) => (
              <li className="s-step" key={s.n}>
                <div className="s-still" aria-hidden>{layer(i === 2 ? "finished" : "plate")}{i === 1 && [layer("greens"), layer("avocado")]}</div>
                <div className="s-title"><span className="s-n">{s.n}</span><h3 className="display">{s.title}</h3></div>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
