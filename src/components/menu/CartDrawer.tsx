"use client";
import { useMemo, useState } from "react";
import { ORDER_PHONE_DISPLAY } from "@/data/ordering";
import { fullChoices, priced, type PricedLine } from "@/lib/order/cart";
import { order, useOrder } from "@/lib/order/store";
import { orderMessage, whatsappLink } from "@/lib/order/message";
import { useMenuLanguage } from "@/lib/i18n/menu-language";
import type { Texts } from "@/lib/i18n/menu-locales";
import Cutout from "./Cutout";
import Stepper from "./Stepper";
import { useDialog } from "./useDialog";
import type { ItemTarget } from "./ItemDialog";

/**
 * The order: every line with its choices, note, price and quantity, the total, and the WhatsApp
 * button. WhatsApp opens with the order written out; the visitor sends it. Nothing here says the
 * order was received, and the cart is never emptied for the visitor: New order asks first.
 */
export default function CartDrawer({ open, onClose, onEdit }: { open: boolean; onClose: () => void; onEdit: (t: ItemTarget) => void }) {
  const ref = useDialog(open, onClose);
  const lines = useOrder();
  const { t, meta } = useMenuLanguage();
  const o = useMemo(() => priced(lines), [lines]);
  const message = useMemo(() => orderMessage(lines, meta), [lines, meta]);
  const [confirming, setConfirming] = useState(false);
  const [summary, setSummary] = useState(false);
  const [copied, setCopied] = useState(false);
  const cur = t.ui("currencyPrefix");
  const close = () => ref.current?.close();

  const copy = async () => {
    try { await navigator.clipboard.writeText(message); setCopied(true); window.setTimeout(() => setCopied(false), 2000); } catch { /* the text stays selectable below */ }
  };

  return (
    <dialog ref={ref} className="cart-d" aria-labelledby="cart-d-title" onClose={() => { setConfirming(false); setSummary(false); }}>
      <div className="cart-in">
        <header className="cart-head">
          <p className="sheet-eyebrow">{t.ui("cartEyebrow")}</p>
          <h2 id="cart-d-title" className="cart-title">{t.ui("cart")} <span className="num">({o.count})</span></h2>
          <button type="button" className="sheet-x" aria-label={t.ui("closeCartAria")} onClick={close}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9m0-9l-9 9" /></svg>
          </button>
        </header>
        {o.lines.length === 0 ? (
          <div className="cart-empty">
            <p>{t.ui("emptyCart")}</p>
            <button type="button" className="btn btn-line" onClick={close}>{t.ui("exploreMenu")}</button>
          </div>
        ) : (
          <>
            <ul className="cart-list" data-lenis-prevent>
              {o.lines.map((l) => <Line key={l.key} l={l} t={t} cur={cur} onEdit={() => onEdit({ product: l.product, edit: { key: l.key, line: l } })} />)}
            </ul>
            <footer className="cart-foot">
              <p className="cart-total"><span>{t.ui("total")}</span><strong className="num">{cur} {o.total}</strong></p>
              <a className="btn btn-wa" href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" data-testid="order-whatsapp">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2a9.8 9.8 0 0 0-8.5 14.7L2.2 21.8l5-1.3A9.8 9.8 0 1 0 12 2.2Zm0 17.9c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.1 8.1 0 1 1 12 20.1Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.9 2.3 1 2.5c.1.2 1.7 2.6 4.2 3.7 1.6.7 2.2.7 3 .6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z" /></svg>
                {t.ui("orderOnWhatsapp")}
              </a>
              <p className="cart-note">{t.ui("orderNote")} <SentTo t={t} /></p>
              <div className="cart-more">
                <button type="button" className="link-btn" aria-expanded={summary} aria-controls="cart-summary" onClick={() => setSummary((s) => !s)}>{t.ui("showSummary")}</button>
                {summary && (
                  <div id="cart-summary" className="cart-summary">
                    <pre dir="ltr" tabIndex={0}>{message}</pre>
                    <button type="button" className="btn btn-sm btn-line" onClick={copy}>{copied ? t.ui("copied") : t.ui("copyOrder")}</button>
                  </div>
                )}
              </div>
              <div className="cart-new">
                {confirming ? (
                  <div className="cart-confirm" role="group" aria-labelledby="cart-confirm-q">
                    <p id="cart-confirm-q">{t.ui("clearCartQuestion")}</p>
                    <div>
                      <button type="button" className="btn btn-sm" onClick={() => { order.clear(); setConfirming(false); }}>{t.ui("clearCart")}</button>
                      <button type="button" className="btn btn-sm btn-line" autoFocus onClick={() => setConfirming(false)}>{t.ui("keepOrder")}</button>
                    </div>
                  </div>
                ) : (
                  <button type="button" className="link-btn" onClick={() => setConfirming(true)}>{t.ui("newOrder")}</button>
                )}
              </div>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}

/** "Order will be sent to {phone}", with the number kept left to right inside any language */
function SentTo({ t }: { t: Texts }) {
  const [before, after = ""] = t.ui("orderSentTo", { phone: "\u0000" }).split("\u0000");
  return <span>{before}<bdi dir="ltr">{ORDER_PHONE_DISPLAY}</bdi>{after}</span>;
}

function Line({ l, t, cur, onEdit }: { l: PricedLine; t: Texts; cur: string; onEdit: () => void }) {
  const name = t.product(l.product).name;
  const choices = fullChoices(l.product, l.options);
  return (
    <li className="cl">
      <div className="cl-img" aria-hidden="true"><Cutout product={l.product} sizes="72px" alt="" /></div>
      <div className="cl-main">
        <p className="cl-name">{name}</p>
        {choices.length > 0 && (
          <p className="cl-opts">{choices.map((c) => `${t.option(c.group, c.name)}${c.extra ? ` (+${cur} ${c.extra})` : ""}`).join(" · ")}</p>
        )}
        {l.note && <p className="cl-note"><b>{t.ui("specialInstructionsLabel")}</b> {l.note}</p>}
        <p className="cl-unit num">{cur} {l.unit} {t.ui("each")}</p>
        <div className="cl-row">
          <Stepper name={name} qty={l.qty} onChange={(n) => order.setQty(l.key, n)} t={t} />
          <strong className="cl-total num">{cur} {l.total}</strong>
        </div>
        <div className="cl-do">
          <button type="button" className="link-btn" aria-label={t.ui("editAria", { name })} onClick={onEdit}>{t.ui("edit")}</button>
          <button type="button" className="link-btn" aria-label={t.ui("removeAria", { name })} onClick={() => order.setQty(l.key, 0)}>{t.ui("remove")}</button>
        </div>
      </div>
    </li>
  );
}
