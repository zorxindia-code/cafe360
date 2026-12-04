"use client";
import { useMotion, ScrollTrigger } from "@/lib/gsap";
import { content } from "@/data/content";

export default function Marquee() {
  const ref = useMotion<HTMLDivElement>((root) => {
    ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", toggleClass: "is-running" });
  });
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined}>
      {[0, 1].map((k) => content.marquee.map((t, i) => (
        <li key={`${k}${t}`} aria-hidden={k > 0 || undefined}>{t}<i className={`sep sep-${i % 2}`} aria-hidden /></li>
      )))}
    </ul>
  );
  return <div className="marquee" ref={ref}><div className="marquee-track">{row(false)}{row(true)}</div></div>;
}
