"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import type { Product } from "@/data/products";
import { categoryName, optionsFor, toneOf } from "@/data/menu";
import Cutout from "./Cutout";

export default function ProductDialog({ product: p, onClose }: { product: Product | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (p && d && !d.open) { d.showModal(); d.scrollTop = 0; }
  }, [p]);
  useLayoutEffect(() => { const d = ref.current; return () => d?.close(); }, []);
  const opts = p ? optionsFor(p) : [];
  return (
    <dialog
      ref={ref} className="sheet" aria-label={p?.name} data-lenis-prevent onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
    >
      {p && (
        <div className="sheet-in">
          <div className="sheet-img" style={{ background: `var(--c-${toneOf(p)})` }}><Cutout product={p} sizes="(max-width: 760px) 100vw, 480px" eager /></div>
          <div className="sheet-text">
            <button type="button" className="sheet-x" onClick={() => ref.current?.close()}>Close</button>
            <p className="label">{categoryName(p.categorySlug)} / {p.subcategory}</p>
            <h2 className="display">{p.name}</h2>
            <p className="sheet-price">{p.currency} {p.price}{p.size ? <span> / {p.size}</span> : null}</p>
            {p.description && <p>{p.description}.</p>}
            <h3>Ingredients</h3>
            <p>{p.ingredients?.length ? p.ingredients.join(", ") : "Not listed yet. Please ask our team."}</p>
            {p.nutrition && (
              <>
                <h3>Nutrition</h3>
                <dl className="facts">{Object.entries(p.nutrition).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              </>
            )}
            {opts.length > 0 && (
              <>
                <h3>Options</h3>
                {opts.map(([name, list]) => (
                  <p key={name} className="opt"><b>{name}:</b> {list.map((o) => (o.extraPrice ? `${o.name} (+AED ${o.extraPrice})` : o.name)).join(", ")}</p>
                ))}
              </>
            )}
            {p.badge && <p className="sheet-note">Menu code: {p.badge}. Please ask our team about dietary needs and allergies.</p>}
          </div>
        </div>
      )}
    </dialog>
  );
}
