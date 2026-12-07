"use client";
import Link from "next/link";
import { gsap, useMotion } from "@/lib/gsap";
import { content } from "@/data/content";
import { visit } from "@/data/navigation";
import { heroProducts, heroSrcSet } from "@/data/hero-products";

const spots = [{ id: "nutella-pancake", c: "tl", d: -60 }, { id: "berries-pancake", c: "tr", d: 70 }, { id: "avacado-toast-with-poached-eggs", c: "bl", d: 80 }, { id: "french-toast", c: "br", d: -70 }];

export default function FinalCta() {
  const c = content.cta;
  const ref = useMotion<HTMLElement>((root, { reduced }) => {
    if (reduced) return;
    root.querySelectorAll<HTMLElement>(".cta-plate").forEach((el, i) => {
      const d = spots[i].d;
      gsap.fromTo(el, { y: d, rotate: -d / 5 }, { y: -d, rotate: d / 5, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.to(el.firstElementChild, { y: 12, duration: 2.4 + i * 0.3, yoyo: true, repeat: -1, ease: "sine.inOut", scrollTrigger: { trigger: root, toggleActions: "play pause resume pause" } });
    });
    // opacity, not visibility: the heading is part of the page before it is scrolled to
    gsap.from(root.querySelectorAll(".cta-h span"), { scale: 0.7, opacity: 0, duration: 0.7, stagger: 0.12, ease: "power4.out", scrollTrigger: { trigger: root, start: "top 60%" } });
  });
  return (
    <section className="cta" ref={ref} aria-labelledby="cta-h">
      {spots.map((s) => {
        const p = heroProducts.find((x) => x.id === s.id)!;
        // eslint-disable-next-line @next/next/no-img-element
        return <div key={s.id} className={`cta-plate cta-${s.c}`} aria-hidden><img src={p.image} srcSet={heroSrcSet(p)} sizes="40vw" width={p.width} height={p.height} alt="" loading="lazy" /></div>;
      })}
      <h2 id="cta-h" className="display cta-h">{c.heading.map((l) => <span key={l}>{l} </span>)}</h2>
      <p>{c.sub}</p>
      <Link className="btn" href={visit.href}>{c.button}</Link>
    </section>
  );
}
