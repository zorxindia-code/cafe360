/**
 * Ordering by WhatsApp: the one place that says where orders go.
 *
 * The number can be changed without touching code with NEXT_PUBLIC_ORDER_WHATSAPP (digits only,
 * country code first, e.g. 971556838426), set at build time. The default is the café's number as
 * published on VISIT US (data/locations.ts).
 */
const DEFAULT_NUMBER = "971556838426";
const raw = (process.env.NEXT_PUBLIC_ORDER_WHATSAPP ?? "").replace(/[\s+()-]/g, "");
export const ORDER_WHATSAPP = /^\d{8,15}$/.test(raw) ? raw : DEFAULT_NUMBER;

/** The number as people write it: +971 55 683 8426 */
export const ORDER_PHONE_DISPLAY = ORDER_WHATSAPP.startsWith("971") && ORDER_WHATSAPP.length === 12
  ? `+971 ${ORDER_WHATSAPP.slice(3, 5)} ${ORDER_WHATSAPP.slice(5, 8)} ${ORDER_WHATSAPP.slice(8)}`
  : `+${ORDER_WHATSAPP}`;
