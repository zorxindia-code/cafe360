"use client";
import { gsap, useMotion } from "@/lib/gsap";
import { content } from "@/data/content";
import { heroProducts } from "@/data/hero-products";
import Icon from "@/components/Icon";

export default function BrandIntro() {
  const c = content.intro;
  const plate = heroProducts.find((p) => p.id === "pistachio-pancake")!;
  const ref = useMotion<HTMLElement>((root, { reduced }) => {
    if (reduced) return;
    const st = { trigger: root, start: "top 65%" };
    gsap.from(root.querySelectorAll(".line > span"), { yPercent: 105, duration: 0.8, stagger: 0.12, ease: "power4.out", scrollTrigger: st });
    gsap.from(root.querySelectorAll(".intro-hi li"), { y: 24, autoAlpha: 0, duration: 0.5, stagger: 0.1, delay: 0.35, ease: "power2.out", scrollTrigger: st });
    gsap.from(root.querySelector(".intro-block"), { scaleX: 0, transformOrigin: "right", duration: 0.9, ease: "power3.inOut", scrollTrigger: st });
    gsap.fromTo(root.querySelector(".intro-plate"), { yPercent: 14, rotate: -8 }, { yPercent: -12, rotate: 8, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true } });
  });
  return (
    <section className="intro wrap" ref={ref} aria-labelledby="intro-h">
      <div className="intro-text">
        <p className="label">{c.label}</p>
        <h2 id="intro-h" className="display h-xl">{c.heading.map((l) => <span className="line" key={l}><span>{l} </span></span>)}</h2>
        <p className="intro-body">{c.body}</p>
        <ul className="intro-hi">{c.highlights.map((h) => <li key={h.title}><Icon name={h.icon} />{h.title}</li>)}</ul>
      </div>
      <div className="intro-art">
        <div className="intro-block" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="intro-plate" src={plate.image} srcSet={`${plate.imageSmall} 640w, ${plate.image} ${plate.width}w`} sizes="(max-width:760px) 90vw, 48vw" width={plate.width} height={plate.height} alt={plate.alt} loading="lazy" />
      </div>
    </section>
  );
}
