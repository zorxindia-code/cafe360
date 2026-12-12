"use client";
import { memo, useRef } from "react";
import type { Nutrition, Product } from "@/data/products";
import { optionsFor } from "@/data/menu";
import type { Texts } from "@/lib/i18n/menu-locales";
import Cutout from "./Cutout";
import Stepper, { Plus } from "./Stepper";

export const sentence = (s: string) => (/[.!?。！？।]$/.test(s) ? s : `${s}.`);

type Props = {
  product: Product;
  t: Texts;
  /** CSS colour: the photo's tile */
  tile: string;
  /** How many of the standard product are in the order, and how many in all (with other choices or notes) */
  qty: number;
  inOrder: number;
  onQty: (p: Product, qty: number) => void;
  onCustomise: (p: Product) => void;
  /** View More: the full details, in a dialog (the photo's own tile goes with it) */
  onMore: (p: Product, tile: string) => void;
};

type Fact = { key: string; label: string; short: string; value: string; unit: string };

/**
 * A product's nutrition facts, the one source for the card line and the details layer: only values
 * cleared for the menu (products.ts), in their own units, and never a zero for a gap. The card line
 * and the details show the same values: every one there is.
 */
export function nutritionFacts(n: Nutrition | undefined, t: Texts): Fact[] {
  if (!n) return [];
  const g = t.ui("unitG");
  const kcal = t.ui("unitKcal");
  type Key = Parameters<Texts["ui"]>[0];
  const all: [string, number | undefined, Key, Key | null, string][] = [
    ["calories", n.calories, "factsCalories", null, kcal],
    ["protein", n.protein, "factsProtein", "shortProtein", g],
    ["carbohydrates", n.carbohydrates, "factsCarbohydrates", "shortCarbs", g],
    ["fat", n.fat, "factsFat", "shortFat", g],
    ["fibre", n.fibre, "factsFibre", "shortFibre", g],
    ["sugar", n.sugar, "factsSugar", "shortSugar", g],
  ];
  return all
    .filter(([, v]) => v !== undefined)
    .map(([key, v, label, short, unit]) => ({ key, label: t.ui(label), short: short ? t.ui(short) : "", value: (v as number).toLocaleString("en"), unit }));
}

/** The card's short nutrition line; an approved estimate says so */
export function nutritionLine(n: Nutrition | undefined, t: Texts) {
  const line = nutritionFacts(n, t).map((f) => [f.value, f.unit, f.short].filter(Boolean).join(" ")).join(" · ");
  return line && n?.basis === "estimated" ? `${line} · ${t.ui("estimatedShort")}` : line;
}

/** A product's nutrition, in full: the one block the details dialog shows */
export function NutritionBlock({ product: p, t }: { product: Product; t: Texts }) {
  const facts = nutritionFacts(p.nutrition, t);
  if (!facts.length) return null;
  return (
    <div className="mc-sec mc-key">
      <h4>{t.ui("nutritionHeading")} <span>({t.ui("perServing")}{p.size ? ` · ${p.size}` : ""})</span></h4>
      {p.nutrition?.basis === "estimated" && <p className="mc-est">{t.ui("estimatedNutrition")}</p>}
      <dl className="mc-facts">
        {facts.map((f) => <div key={f.key}><dt>{f.label}</dt><dd><b className="num">{f.value}</b> {f.unit}</dd></div>)}
      </dl>
      {/* A drink made to order: these are for the standard recipe */}
      {optionsFor(p).length > 0 && <p className="mc-note">{t.ui("nutritionBaseNote")}</p>}
    </div>
  );
}

/**
 * A product on the menu page: the photo, then name and its nutrition; price and Customize; View
 * Details and Add (or the quantity). The photo and View Details open the same thing: the product in
 * full, in a dialog (ProductDialog). The card never changes size.
 */
function MenuCard({ product: p, t, tile, qty, inOrder, onQty, onCustomise, onMore }: Props) {
  const more = useRef<HTMLButtonElement>(null);
  const id = `card-${p.id}`;
  const tx = t.product(p);
  const cur = t.ui("currencyPrefix");
  const nutri = nutritionLine(p.nutrition, t);
  // Focused first (Safari does not focus a clicked button, and the photo is not a button), so the
  // dialog hands the focus back to View Details when it closes
  const open = () => { more.current?.focus({ preventScroll: true }); onMore(p, tile); };

  return (
    <article className="card mc" data-id={p.id} aria-labelledby={`${id}-title`}>
      <div className="card-img" style={{ background: tile }}>
        {/* The whole photo opens the details; for keyboards and screen readers, View Details does */}
        <div className="mc-photo" aria-hidden="true" onClick={open}>
          <Cutout product={p} sizes="(max-width: 599px) 46vw, (max-width: 1100px) 31vw, 20vw" alt={tx.name} />
        </div>
        {inOrder > 0 && <span className="mc-badge">{t.ui("inCartCount", { n: inOrder })}</span>}
      </div>
      {/* Each row of the card is its own size container, so the card itself can share its row's lines (subgrid) */}
      <div className="card-t"><h4 id={`${id}-title`} className="card-name">{tx.name}</h4></div>
      {nutri && <div className="card-n"><p className="card-nutri">{nutri}</p></div>}
      <div className="card-buy">
        <span className="card-price num">{cur} {p.price}</span>
        {/* Every product: its options and a note, or a note alone, in the same dialog */}
        <button
          type="button" className="card-opt" aria-haspopup="dialog" aria-describedby={`${id}-title`} onClick={() => onCustomise(p)}
          onPointerDown={(e) => { if (e.pointerType !== "mouse") e.currentTarget.setAttribute("data-tap", ""); }}
          onAnimationEnd={(e) => e.currentTarget.removeAttribute("data-tap")}
        >
          {t.ui("customize")}
        </button>
      </div>
      <div className="card-act">
        <button ref={more} type="button" className="card-more card-dt" aria-haspopup="dialog" aria-describedby={`${id}-title`} onClick={open}>
          <span>{t.ui("viewDetails")}</span>
        </button>
        {/* Add, or − qty +, in a slot as wide as the stepper: changing one for the other moves nothing */}
        <div className="card-qty">
          {qty > 0 ? (
            <Stepper name={tx.name} qty={qty} onChange={(q) => onQty(p, q)} t={t} />
          ) : (
            <button type="button" className="add-b" aria-label={t.ui("addAria", { name: tx.name })} onClick={() => onQty(p, 1)}>
              <Plus /><span>{t.ui("addToCart")}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default memo(MenuCard);
