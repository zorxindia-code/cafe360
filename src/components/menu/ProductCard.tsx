import type { Product } from "@/data/products";
import { categoryName, tileTone } from "@/data/menu";
import Cutout from "./Cutout";

export default function ProductCard({ product: p, index, onOpen }: { product: Product; index: number; onOpen: (p: Product) => void }) {
  return (
    <article className="card">
      <button type="button" className="card-hit" onClick={() => onOpen(p)} aria-haspopup="dialog" aria-label={`View details: ${p.name}, ${p.currency} ${p.price}`}>
        <span className="card-img" style={{ background: `var(--c-${tileTone(index)})` }}>
          <Cutout product={p} sizes="(max-width: 760px) 50vw, 32vw" alt="" />
        </span>
        <span className="card-row"><strong className="card-name">{p.name}</strong><span className="card-price">{p.currency} {p.price}</span></span>
        <span className="card-row card-meta"><span>{categoryName(p.categorySlug)}</span><span className="card-more">View Details</span></span>
      </button>
    </article>
  );
}
