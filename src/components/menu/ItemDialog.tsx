"use client";
import { useId, useState, type FormEvent } from "react";
import { optionsFor, type OptionGroup } from "@/data/menu";
import type { Product } from "@/data/products";
import { fullChoices, NOTE_MAX, tidyNote, unitPrice, type CartLine, type Choices } from "@/lib/order/cart";
import { order } from "@/lib/order/store";
import { useMenuLanguage } from "@/lib/i18n/menu-language";
import type { Texts, UiKey } from "@/lib/i18n/menu-locales";
import Stepper from "./Stepper";
import { useDialog } from "./useDialog";

/** What the dialog is for: a product to add (with choices or a note), or a line of the order to change */
export type ItemTarget = { product: Product; edit?: { key: string; line: CartLine } };

const LEGEND: Record<OptionGroup, UiKey> = { beans: "coffeeBeans", milk: "milks", syrup: "syrups" };

/**
 * Make it yours: the drink's options (only those PRESS'D offered for it, at their prices), a note for
 * the café, and how many. Products without options get the note and the quantity.
 */
export default function ItemDialog({ target, onClose }: { target: ItemTarget | null; onClose: () => void }) {
  const ref = useDialog(!!target, onClose);
  const { t } = useMenuLanguage();
  return (
    <dialog ref={ref} className="sheet" aria-labelledby="item-d-name" data-lenis-prevent>
      {target && <ItemForm key={`${target.product.id}|${target.edit?.key ?? ""}`} target={target} t={t} done={() => ref.current?.close()} />}
    </dialog>
  );
}

function ItemForm({ target: { product: p, edit }, t, done }: { target: ItemTarget; t: Texts; done: () => void }) {
  const groups = optionsFor(p);
  const [choices, setChoices] = useState<Choices>(() => Object.fromEntries(fullChoices(p, edit?.line.options).map((c) => [c.group, c.name])));
  const [note, setNote] = useState(edit?.line.note ?? "");
  const [qty, setQty] = useState(edit?.line.qty ?? 1);
  const id = useId();
  const name = t.product(p).name;
  const unit = unitPrice(p, choices);
  const cur = t.ui("currencyPrefix");
  const drink = groups.length > 0;

  const save = (e: FormEvent) => {
    e.preventDefault();
    const line: CartLine = { id: p.id, qty, options: choices, note: tidyNote(note) };
    if (edit) order.replace(edit.key, line); else order.add(line);
    done();
  };

  return (
    <form className="sheet-in" onSubmit={save}>
      <header className="sheet-head">
        <p className="sheet-eyebrow">{t.ui(drink ? "customizeYourDrink" : "customiseYourOrder")}</p>
        <h2 id="item-d-name" className="sheet-name">{name}</h2>
        <p className="sheet-price">{cur} {p.price}{p.size ? <span> / {p.size}</span> : null}</p>
        <button type="button" className="sheet-x" aria-label={t.ui("close")} onClick={done}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9m0-9l-9 9" /></svg>
        </button>
      </header>
      <div className="sheet-body">
        {groups.map(([group, list]) => (
          <fieldset key={group} className="opt">
            <legend>{t.ui(LEGEND[group])}</legend>
            <div className="opt-list">
              {list.map((o) => (
                <label key={o.name} className="opt-i">
                  <input type="radio" name={`${id}-${group}`} value={o.name} checked={choices[group] === o.name} onChange={() => setChoices((c) => ({ ...c, [group]: o.name }))} />
                  <span>{t.option(group, o.name)}{o.extraPrice ? <small> +{cur} {o.extraPrice}</small> : null}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <div className="note">
          <label htmlFor={`${id}-note`}>{t.ui(drink ? "commentHeading" : "specialInstructions")}</label>
          <textarea
            id={`${id}-note`} rows={3} maxLength={NOTE_MAX} value={note} onChange={(e) => setNote(e.target.value)}
            placeholder={t.ui(drink ? "commentPlaceholder" : "instructionsPlaceholder")} aria-describedby={`${id}-count`}
          />
          <p id={`${id}-count`} className="note-count">{note.length}/{NOTE_MAX}</p>
        </div>
        <div className="sheet-qty">
          <span>{t.ui("quantity")}</span>
          <Stepper name={name} qty={qty} min={1} onChange={setQty} t={t} size="lg" />
        </div>
      </div>
      <footer className="sheet-foot">
        <button type="button" className="btn btn-line" onClick={done}>{t.ui("cancel")}</button>
        <button type="submit" className="btn">
          <span>{t.ui(edit ? "saveChanges" : "addToOrder")} · <span className="num">{cur} {unit * qty}</span></span>
        </button>
      </footer>
    </form>
  );
}
