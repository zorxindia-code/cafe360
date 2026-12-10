"use client";
import type { Product } from "@/data/products";
import { useMenuLanguage } from "@/lib/i18n/menu-language";
import Cutout from "./Cutout";
import { NutritionBlock, sentence } from "./MenuCard";
import { Plus } from "./Stepper";
import { useDialog } from "./useDialog";

/** What View More opens: the product, and its photo's tile */
export type MoreTarget = { product: Product; tile: string };

/**
 * View More: everything about a product in one modal dialog. The photo on its own tile on one side;
 * name, price, description, what is inside and the full nutrition on the other; Customize and Add to
 * Order at the foot, through the same dialog and order as the card. Stacked on narrow screens, the
 * information scrolling inside. The browser handles the focus and Escape (see useDialog), and the
 * page underneath does not move.
 */
export default function ProductDialog({ target, onClose, onCustomise, onAdd }: {
  target: MoreTarget | null; onClose: () => void; onCustomise: (p: Product) => void; onAdd: (p: Product) => void;
}) {
  const ref = useDialog(!!target, onClose);
  const { t } = useMenuLanguage();
  const done = () => ref.current?.close();
  const p = target?.product;
  const tx = p ? t.product(p) : null;
  const cur = t.ui("currencyPrefix");
  return (
    <dialog ref={ref} className="sheet pd" aria-labelledby="pd-name" data-lenis-prevent>
      {p && tx && (
        <div className="pd-in">
          {/* First, so the focus starts on Close when the dialog opens */}
          <button type="button" className="sheet-x" aria-label={t.ui("close")} onClick={done}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9m0-9l-9 9" /></svg>
          </button>
          <div className="pd-img" style={{ background: target.tile }}>
            <Cutout product={p} sizes="(max-width: 760px) 92vw, 480px" alt={tx.name} />
          </div>
          <div className="pd-info">
            <div className="pd-body">
              <p className="sheet-eyebrow">{t.category(p.categorySlug)} / {t.subcategory(p.subcategoryId, p.subcategory)}</p>
              <div className="pd-title">
                <h2 id="pd-name" className="sheet-name">{tx.name}</h2>
                <p className="pd-price num">{cur} {p.price}{p.size ? <span> / {p.size}</span> : null}</p>
              </div>
              <p className="pd-desc">{sentence(tx.description)}</p>
              {tx.ingredients?.length ? (
                <div className="mc-sec mc-key"><h4>{t.ui("whatsInside")}</h4><ul className="pd-list">{tx.ingredients.map((i) => <li key={i}>{i}</li>)}</ul></div>
              ) : null}
              <NutritionBlock product={p} t={t} />
            </div>
            <div className="pd-foot">
              <button type="button" className="btn pd-opt" onClick={() => { done(); onCustomise(p); }}>{t.ui("customize")}</button>
              <button type="button" className="btn pd-add" onClick={() => { onAdd(p); done(); }}><Plus />{t.ui("addToOrder")}</button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
