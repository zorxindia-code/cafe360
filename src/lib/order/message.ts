import { ORDER_WHATSAPP } from "@/data/ordering";
import { menu } from "@/data/menu";
import type { Product } from "@/data/products";
import { fullChoices, priced, type CartLine } from "./cart";

/**
 * The WhatsApp message for an order, written in English for the café's staff whatever language the
 * menu was in. It asks; it never says the order has been received: that is for the café to reply.
 */
const GROUP = { beans: "Beans", milk: "Milk", syrup: "Syrup" } as const;
const aed = (n: number) => `AED ${n}`;
/** The name staff read: when two dishes share a name (Build Your Own is a shake and a smoothie), with its subcategory */
const staffName = (p: Product) => (menu.some((x) => x !== p && x.name === p.name) ? `${p.name} (${p.subcategory})` : p.name);

export function orderMessage(lines: readonly CartLine[], language?: { englishName: string; nativeName: string }) {
  const o = priced(lines);
  const out = ["Hello CAFE360, I would like to place an order:", ""];
  o.lines.forEach((l, i) => {
    out.push(`${i + 1}. ${l.qty} × ${staffName(l.product)} — ${aed(l.total)}`);
    const choices = fullChoices(l.product, l.options);
    if (choices.length) out.push(`   ${choices.map((c) => `${GROUP[c.group]}: ${c.name}${c.extra ? ` (+${aed(c.extra)})` : ""}`).join(", ")}`);
    if (l.qty > 1) out.push(`   ${aed(l.unit)} each`);
    if (l.note) out.push(`   Note: ${l.note.replace(/\s*\n\s*/g, " / ")}`);
  });
  out.push("", `Items: ${o.count}`, `Total: ${aed(o.total)}`);
  if (language && language.englishName !== "English") out.push("", `Menu language: ${language.englishName} (${language.nativeName})`);
  out.push("", "Sent from the CAFE360 online menu. Please reply to confirm my order.");
  return out.join("\n");
}

/** The wa.me address that opens WhatsApp with the message ready to send (nothing is sent until the visitor does) */
export const whatsappLink = (message: string) => `https://wa.me/${ORDER_WHATSAPP}?text=${encodeURIComponent(message)}`;
