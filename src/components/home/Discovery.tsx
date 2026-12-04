"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap, useMotion } from "@/lib/gsap";
import { content } from "@/data/content";
import { moods } from "@/data/featured";
import { byId, photoOf, categoryName } from "@/data/menu";
import Cutout from "@/components/menu/Cutout";

export default function Discovery() {
  const [m, setM] = useState(0);
  const [i, setI] = useState(0);
  const mood = moods[m];
  const list = mood.products.map(byId);
  const p = list[i];
  const main = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const spin = useRef(0);
  const ref = useMotion<HTMLElement>((root, { reduced }) => {
    if (reduced) return;
    gsap.from(root.querySelectorAll(".d-moods li"), { xPercent: -8, autoAlpha: 0, duration: 0.6, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: root, start: "top 60%" } });
    gsap.from(root.querySelector(".d-wheel"), { scale: 0.82, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "top 20%", scrub: true } });
  });
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!main.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rise = photoOf(p)?.rise;
    const t = gsap.fromTo(main.current, rise ? { yPercent: 60, autoAlpha: 0 } : { rotate: 70 * (spin.current || 1), scale: 0.6, autoAlpha: 0 }, { yPercent: 0, rotate: 0, scale: 1, autoAlpha: 1, duration: 0.7, ease: "power3.out", clearProps: "all" });
    return () => { t.revert(); };
  }, [p]);
  const step = (d: number) => { spin.current = d; setI((i + d + list.length) % list.length); };
  const x0 = useRef<number | null>(null);
  return (
    <section className="disco" ref={ref} style={{ background: `var(--c-${mood.tone})` }} aria-labelledby="disco-h">
      <div className="wrap disco-in">
        <div>
          <p className="label">{content.discovery.label}</p>
          <h2 id="disco-h" className="display h-lg">{content.discovery.heading}</h2>
          <ul className="d-moods">
            {moods.map((x, k) => (
              <li key={x.id}><button type="button" aria-pressed={k === m} onClick={() => { spin.current = k > m ? 1 : -1; setM(k); setI(0); }}>{x.label}</button></li>
            ))}
          </ul>
        </div>
        <div className="d-right">
          <div
            className="d-wheel" style={{ "--turn": `${-i * 90}deg` } as React.CSSProperties}
            onPointerDown={(e) => { x0.current = e.clientX; }}
            onPointerUp={(e) => { const d = e.clientX - (x0.current ?? e.clientX); x0.current = null; if (Math.abs(d) > 40) step(d < 0 ? 1 : -1); }}
            onPointerCancel={() => { x0.current = null; }}
          >
            <div className="d-disc"><div className="d-main" ref={main} key={p.id}><Cutout product={p} sizes="(max-width:760px) 80vw, 40vw" /></div></div>
            {list.map((s, k) => (
              <button key={k} type="button" className="d-sat" style={{ "--a": `${k * 90}deg` } as React.CSSProperties} aria-pressed={k === i} aria-label={`Show ${s.name}`} onClick={() => { spin.current = 1; setI(k); }}>
                <span><Cutout product={s} sizes="110px" alt="" /></span>
              </button>
            ))}
          </div>
          <div className="d-info" aria-live="polite">
            <h3>{p.name}</h3><p>{p.currency} {p.price}</p>
            <Link className="btn" href={`/menu?category=${mood.category}`}>See {categoryName(mood.category)}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
