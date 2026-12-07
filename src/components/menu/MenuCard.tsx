"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import type { Product } from "@/data/products";
import { categoryName, optionsFor } from "@/data/menu";
import Cutout from "./Cutout";

const SHUT = "inset(100% 0% 0% 0%)"; // the coloured layer waits below the photo's bottom edge
const OPEN = "inset(0% 0% 0% 0%)";
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sentence = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`);

type Props = {
  product: Product;
  /** CSS colours: the photo's tile, and the details layer */
  tile: string;
  tone: string;
  open: boolean;
  /** Still on its way out after another product (or Close) took over */
  closing: boolean;
  onOpen: (id: string) => void;
  onClose: (id: string) => void;
  onClosed: (id: string) => void;
  /** Waiting behind Show more: in the page, not shown */
  hidden?: boolean;
};

/**
 * A product on the menu page. Its details open in place: a coloured layer rises over the photo from
 * the bottom edge, uncovering the product's information as it goes, and sinks back down to close.
 * The photo stays where it is underneath, and the card never changes size.
 * (The home page's menu keeps ProductCard and its details window.)
 */
export default function MenuCard({ product: p, tile, tone, open, closing, onOpen, onClose, onClosed, hidden }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const id = `details-${p.id}`;
  const shown = open || closing;
  const opts = optionsFor(p);

  // One wipe, turned round from wherever it is if the visitor changes their mind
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
        gsap.to(el, { opacity: 1, duration: 0.18, ease: "none" });
        gsap.set(inner, { autoAlpha: 1, y: 0 });
      } else {
        if (!el.style.clipPath) gsap.set(el, { clipPath: SHUT });
        gsap.set(el, { autoAlpha: 1 });
        gsap.to(el, { clipPath: OPEN, duration: 0.55, ease: "power3.inOut" });
        gsap.fromTo(inner, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, ease: "power3.out", delay: 0.2 });
      }
      body.current?.focus({ preventScroll: true }); // keyboard and screen reader users land in the details
    } else {
      const done = () => onClosed(p.id);
      if (still()) gsap.to(el, { autoAlpha: 0, duration: 0.15, ease: "none", onComplete: done });
      else {
        gsap.to(inner, { autoAlpha: 0, duration: 0.16, ease: "power1.in" });
        gsap.to(el, { clipPath: SHUT, duration: 0.45, ease: "power3.inOut", onComplete: done });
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
    <article className="card mc" data-id={p.id} data-open={open ? "" : undefined} hidden={hidden} onKeyDown={(e) => { if (e.key === "Escape" && open) { e.stopPropagation(); close(); } }}>
      <div className="card-img" style={{ background: tile }}>
        {/* The whole photo opens the details; for keyboards and screen readers, the button below does */}
        <div className="mc-photo" aria-hidden="true" onClick={() => onOpen(p.id)}>
          <Cutout product={p} sizes="(max-width: 760px) 50vw, 32vw" alt={p.name} />
        </div>
        {shown && (
          <div ref={panel} className="mc-panel" style={{ background: tone }}>
            <div ref={body} id={id} className="mc-body" role="region" aria-labelledby={`${id}-name`} tabIndex={0}>
              <div className="mc-in">
                <p className="mc-cat">{categoryName(p.categorySlug)} / {p.subcategory}</p>
                <h2 id={`${id}-name`} className="mc-name">{p.name}</h2>
                <p className="mc-price">{p.currency} {p.price}{p.size ? <span> / {p.size}</span> : null}</p>
                <p className="mc-desc">{sentence(p.description)}</p>
                {p.ingredients?.length ? <div className="mc-sec"><h3>Ingredients</h3><p>{p.ingredients.join(", ")}</p></div> : null}
                {p.nutrition && (
                  <div className="mc-sec">
                    <h3>Nutrition</h3>
                    <dl className="mc-facts">{Object.entries(p.nutrition).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                  </div>
                )}
                {opts.length > 0 && (
                  <div className="mc-sec">
                    <h3>Options</h3>
                    {opts.map(([name, list]) => <p key={name}><b>{name}:</b> {list.map((o) => (o.extraPrice ? `${o.name} (+AED ${o.extraPrice})` : o.name)).join(", ")}</p>)}
                  </div>
                )}
              </div>
            </div>
            <button type="button" className="mc-x" aria-label={`Close details: ${p.name}`} onClick={close}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9m0-9l-9 9" /></svg>
            </button>
          </div>
        )}
      </div>
      <div className="card-row"><strong className="card-name">{p.name}</strong><span className="card-price">{p.currency} {p.price}</span></div>
      <div className="card-row card-meta">
        <span>{categoryName(p.categorySlug)}</span>
        <button ref={toggle} type="button" className="card-more" aria-expanded={open} aria-controls={shown ? id : undefined} onClick={() => (open ? close() : onOpen(p.id))}>
          {open ? "Close Details" : "View Details"}
        </button>
      </div>
    </article>
  );
}
