"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { gsap, useMotion } from "@/lib/gsap";
import { content } from "@/data/content";
import { featuredIds } from "@/data/featured";
import { byId, menu, menuCategories } from "@/data/menu";
import type { Product } from "@/data/products";
import ProductCard from "@/components/menu/ProductCard";
import ProductDialog from "@/components/menu/ProductDialog";

const COUNT = 6;
const pick = (slug: string) => (slug ? menu.filter((p) => p.categorySlug === slug) : featuredIds.map(byId)).slice(0, COUNT);

export default function MenuShowcase() {
  const [cat, setCat] = useState("");
  const [open, setOpen] = useState<Product | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const ref = useMotion<HTMLElement>((root, { reduced }) => {
    if (reduced) return;
    gsap.from(root.querySelectorAll(".menu-head > *"), { x: -50, autoAlpha: 0, duration: 0.7, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: root, start: "top 70%" } });
  });
  const choose = (slug: string) => {
    if (slug === cat) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || !grid.current) return setCat(slug);
    gsap.killTweensOf(grid.current.children);
    gsap.to(grid.current.children, {
      autoAlpha: 0, y: -12, duration: 0.18, stagger: 0.02, ease: "power1.in",
      onComplete: () => {
        setCat(slug);
        requestAnimationFrame(() => grid.current && gsap.fromTo(grid.current.children, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.05, ease: "power3.out", clearProps: "all" }));
      },
    });
  };
  return (
    <section className="menu-show wrap" ref={ref} aria-labelledby="menu-h">
      <div className="menu-head">
        <h2 id="menu-h" className="display h-lg">{content.menu.heading}</h2>
        <p>{content.menu.sub}</p>
        <div className="chips" role="group" aria-label="Filter by category" data-lenis-prevent-touch>
          {[{ slug: "", name: "Favourites" }, ...menuCategories].map((c) => (
            <button key={c.slug} type="button" aria-pressed={cat === c.slug} onClick={() => choose(c.slug)}>{c.name}</button>
          ))}
        </div>
      </div>
      <div className="cards cards-home" ref={grid}>{pick(cat).map((p, i) => <ProductCard key={p.id} index={i} product={p} onOpen={setOpen} />)}</div>
      <div className="menu-foot"><Link className="btn" href={cat ? `/menu?category=${cat}` : "/menu"}>Explore Full Menu</Link></div>
      <ProductDialog product={open} onClose={() => setOpen(null)} />
    </section>
  );
}
