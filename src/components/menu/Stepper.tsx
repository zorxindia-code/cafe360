"use client";
import { MAX_QTY } from "@/lib/order/cart";
import type { Texts } from "@/lib/i18n/menu-locales";

const Minus = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10" /></svg>;
export const Plus = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M8 3v10" /></svg>;

/** − qty +. Taking the last one away (0) is up to the caller: on a card or in the cart it removes the line. */
export default function Stepper({ name, qty, min = 0, onChange, t, size }: { name: string; qty: number; min?: number; onChange: (n: number) => void; t: Texts; size?: "lg" }) {
  return (
    <div className={`step${size ? ` step-${size}` : ""}`} role="group" aria-label={t.ui("quantityAria", { name })}>
      <button type="button" className="step-b" aria-label={t.ui("removeOneAria", { name })} disabled={qty <= min} onClick={() => onChange(qty - 1)}><Minus /></button>
      <output className="step-n" aria-live="polite">{qty}</output>
      <button type="button" className="step-b" aria-label={t.ui("addOneAria", { name })} disabled={qty >= MAX_QTY} onClick={() => onChange(qty + 1)}><Plus /></button>
    </div>
  );
}
