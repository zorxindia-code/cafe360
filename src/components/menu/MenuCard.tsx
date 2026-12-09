"use client";
import { memo, useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import type { Nutrition, Product } from "@/data/products";
import { optionsFor } from "@/data/menu";
import type { Texts } from "@/lib/i18n/menu-locales";
import Cutout from "./Cutout";
import Stepper, { Plus } from "./Stepper";

const SHUT = "inset(100% 0% 0% 0%)"; // the coloured layer waits below the photo's bottom edge
const OPEN = "inset(0% 0% 0% 0%)";
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sentence = (s: string) => (/[.!?。！？।]$/.test(s) ? s : `${s}.`);

type Props = {
  product: Product;
  t: Texts;
  /** CSS colours: the photo's tile, and the details layer */
  tile: string;
  tone: string;
  open: boolean;
  /** Still on its way out after another product (or Close) took over */
  closing: boolean;
  onOpen: (id: string) => void;
  onClose: (id: string) => void;
  onClosed: (id: string) => void;
  /** How many of the standard product are in the order, and how many in all (with other choices or notes) */
  qty: number;
  inOrder: number;
  onQty: (p: Product, qty: number) => void;
  onCustomise: (p: Product) => void;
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

/**
 * A product on the menu page. Its details open in place: a coloured layer rises over the photo from
 * the bottom edge, uncovering the product's information as it goes, and sinks back down to close.
 * The photo stays where it is underneath, and the card never changes size. Below the photo: name and
 * its nutrition; price and Customize; View Details and Add (or the quantity).
 */
function MenuCard({ product: p, t, tile, tone, open, closing, onOpen, onClose, onClosed, qty, inOrder, onQty, onCustomise }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const id = `details-${p.id}`;
  const shown = open || closing;
  const opts = optionsFor(p);
  const tx = t.product(p);
  const cur = t.ui("currencyPrefix");
  const facts = nutritionFacts(p.nutrition, t);
  const nutri = nutritionLine(p.nutrition, t);

  // One masked wipe (about 0.3 s), turned round from wherever it is if the visitor changes their mind
  useLayoutEffect(() => {
    const el = panel.current;
    const inner = body.current?.firstElementChild;
    if (!el || !inner) return;
    gsap.killTweensOf([el, inner]);
    if (open) {
      if (still()) {
        // A short fade, no movement. Visible from the first frame (only the opacity fades), because
        // a hidden element cannot take the focus below
        if (!el.style.opacity) gsap.set(el, { opacity: 0 });
        gsap.set(el, { clipPath: OPEN, visibility: "inherit" });
        gsap.to(el, { opacity: 1, duration: 0.16, ease: "none" });
        gsap.set(inner, { autoAlpha: 1, y: 0 });
      } else {
        if (!el.style.clipPath) gsap.set(el, { clipPath: SHUT });
        gsap.set(el, { autoAlpha: 1 });
        gsap.to(el, { clipPath: OPEN, duration: 0.32, ease: "power3.out" });
        gsap.fromTo(inner, { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.26, ease: "power2.out", delay: 0.08 });
      }
      body.current?.focus({ preventScroll: true }); // keyboard and screen reader users land in the details
    } else {
      const done = () => onClosed(p.id);
      if (still()) gsap.to(el, { autoAlpha: 0, duration: 0.14, ease: "none", onComplete: done });
      else {
        gsap.to(inner, { autoAlpha: 0, duration: 0.12, ease: "power1.in" });
        gsap.to(el, { clipPath: SHUT, duration: 0.26, ease: "power2.in", onComplete: done });
      }
    }
    return () => { gsap.killTweensOf([el, inner]); };
  }, [open, onClosed, p.id]);

  // Long details scroll inside the layer: say so with a fade at the bottom, and keep the page's
  // smooth scrolling out of the way only while there is something to scroll
  useEffect(() => {
    const s = body.current;
    if (!open || !s) return;
    const fit = () => {
      const over = s.scrollHeight > s.clientHeight + 1;
      s.toggleAttribute("data-lenis-prevent", over);
      s.toggleAttribute("data-more", over && s.scrollTop + s.clientHeight < s.scrollHeight - 2);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(s);
    if (s.firstElementChild) ro.observe(s.firstElementChild);
    s.addEventListener("scroll", fit, { passive: true });
    return () => { ro.disconnect(); s.removeEventListener("scroll", fit); };
  }, [open]);

  const close = () => {
    toggle.current?.focus({ preventScroll: true });
    onClose(p.id);
  };

  return (
    <article className="card mc" data-id={p.id} data-open={open ? "" : undefined} aria-labelledby={`${id}-title`} onKeyDown={(e) => { if (e.key === "Escape" && open) { e.stopPropagation(); close(); } }}>
      <div className="card-img" style={{ background: tile }}>
        {/* The whole photo opens the details; for keyboards and screen readers, the button below does */}
        <div className="mc-photo" aria-hidden="true" onClick={() => onOpen(p.id)}>
          <Cutout product={p} sizes="(max-width: 599px) 46vw, (max-width: 1100px) 31vw, 20vw" alt={tx.name} />
        </div>
        {inOrder > 0 && <span className="mc-badge">{t.ui("inCartCount", { n: inOrder })}</span>}
        {shown && (
          <div ref={panel} className="mc-panel" style={{ background: tone }}>
            <div ref={body} id={id} className="mc-body" role="region" aria-labelledby={`${id}-name`} tabIndex={0}>
              <div className="mc-in">
                <p className="mc-cat">{t.category(p.categorySlug)} / {t.subcategory(p.subcategoryId, p.subcategory)}</p>
                <h3 id={`${id}-name`} className="mc-name">{tx.name}</h3>
                {/* Name, then what matters most at a wellness café: nutrition and ingredients, then the rest */}
                {facts.length > 0 && (
                  <div className="mc-sec mc-key">
                    <h4>{t.ui("nutritionHeading")} <span>({t.ui("perServing")}{p.size ? ` · ${p.size}` : ""})</span></h4>
                    {p.nutrition?.basis === "estimated" && <p className="mc-est">{t.ui("estimatedNutrition")}</p>}
                    <dl className="mc-facts">
                      {facts.map((f) => <div key={f.key}><dt>{f.label}</dt><dd><b className="num">{f.value}</b> {f.unit}</dd></div>)}
                    </dl>
                    {/* A drink made to order: these are for the standard recipe */}
                    {opts.length > 0 && <p className="mc-note">{t.ui("nutritionBaseNote")}</p>}
                  </div>
                )}
                {tx.ingredients?.length ? <div className="mc-sec mc-key"><h4>{t.ui("whatsInside")}</h4><p>{tx.ingredients.join(", ")}</p></div> : null}
                <div className="mc-sec">
                  <h4>{t.ui("descriptionHeading")}</h4>
                  <p className="mc-desc">{sentence(tx.description)}</p>
                  <p className="mc-price">{cur} {p.price}{p.size ? <span> / {p.size}</span> : null}</p>
                </div>
                {opts.length > 0 && (
                  <div className="mc-sec">
                    <h4>{t.ui("optionsHeading")}</h4>
                    {opts.map(([group, list]) => (
                      <p key={group}><b>{t.ui(group === "beans" ? "coffeeBeans" : group === "milk" ? "milks" : "syrups")}:</b> {list.map((o) => (o.extraPrice ? `${t.option(group, o.name)} (+${cur} ${o.extraPrice})` : t.option(group, o.name))).join(", ")}</p>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <button type="button" className="mc-x" aria-label={t.ui("closeDetailsAria")} onClick={close}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9m0-9l-9 9" /></svg>
            </button>
          </div>
        )}
      </div>
      {/* Each row of the card is its own size container, so the card itself can share its row's lines (subgrid) */}
      <div className="card-t"><h3 id={`${id}-title`} className="card-name">{tx.name}</h3></div>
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
        {/* Both labels share one cell, so the button is as wide as the longer and never shifts when it flips */}
        <button ref={toggle} type="button" className="card-more card-dt" aria-expanded={open} aria-controls={shown ? id : undefined} aria-describedby={`${id}-title`} onClick={() => (open ? close() : onOpen(p.id))}>
          <span aria-hidden={open || undefined}>{t.ui("viewDetails")}</span>
          <span aria-hidden={!open || undefined}>{t.ui("closeDetails")}</span>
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
