"use client";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { categoryName, menu, menuCategories } from "@/data/menu";
import type { Product } from "@/data/products";
import ProductCard from "./ProductCard";
import ProductDialog from "./ProductDialog";

const PAGE = 24;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

export default function MenuFromUrl() {
  const slug = useSearchParams().get("category") ?? "";
  return <MenuBrowser cat={menuCategories.some((c) => c.slug === slug) ? slug : ""} />;
}

export function MenuBrowser({ cat }: { cat: string }) {
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [open, setOpen] = useState<Product | null>(null);
  const found = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    return menu.filter((p) => {
      if (cat && p.categorySlug !== cat) return false;
      const text = norm([p.name, p.description, p.subcategory, categoryName(p.categorySlug), ...(p.ingredients ?? [])].join(" "));
      return words.every((w) => text.includes(w));
    });
  }, [q, cat]);
  const choose = (slug: string) => {
    setLimit(PAGE);
    window.history.replaceState(null, "", slug ? `/menu?category=${slug}` : "/menu");
  };
  return (
    <>
      <div className="menu-tools">
        <label className="search"><span>Search the menu</span><input type="search" value={q} placeholder="Acai, latte, salmon…" onChange={(e) => { setQ(e.target.value); setLimit(PAGE); }} /></label>
        <div className="chips" role="group" aria-label="Filter by category">
          {[{ slug: "", name: "All" }, ...menuCategories].map((c) => <button key={c.slug} type="button" aria-pressed={cat === c.slug} onClick={() => choose(c.slug)}>{c.name}</button>)}
        </div>
        <p className="count" role="status">{found.length} {found.length === 1 ? "item" : "items"}</p>
      </div>
      {found.length ? <div className="cards">{found.slice(0, limit).map((p, i) => <ProductCard key={p.id} index={i} product={p} onOpen={setOpen} />)}</div>
        : <div className="none"><p className="display h-md">NOTHING HERE.</p><p>Try another word or category.</p><button type="button" className="btn" onClick={() => { setQ(""); choose(""); }}>Show everything</button></div>}
      {found.length > limit && <div className="menu-foot"><button type="button" className="btn" onClick={() => setLimit(limit + PAGE)}>Show more</button></div>}
      <ProductDialog product={open} onClose={() => setOpen(null)} />
    </>
  );
}
