// Local SEO: the business details the studio may change. Pure module. The defaults are the details
// CAFE360 confirmed (src/data/locations.ts); an empty field keeps the default. The café's name, map
// pin and Google Maps destination are not editable here: the client-approved listing stays until
// the Google Business Profile is officially rebranded (and that profile is never changed from here).

import { SettingsValidationError, cleanText } from "./pages";

export interface BusinessInfo {
  /** One or two sentences for search engines (structured data). */
  description: string;
  /** Up to four lines, as shown on the site. */
  address: string;
  /** For structured data: street, building and community. */
  streetAddress: string;
  phone: string;
  email: string;
  /** As shown on the site, e.g. "7:00 AM to 11:00 PM". */
  hoursText: string;
  /** Every day, 24-hour "HH:MM". */
  opens: string;
  closes: string;
  instagram: string;
  facebook: string;
  tiktok: string;
}
export type BusinessOverrides = Partial<BusinessInfo>;

export const BUSINESS_FIELDS: (keyof BusinessInfo)[] = ["description", "address", "streetAddress", "phone", "email", "hoursText", "opens", "closes", "instagram", "facebook", "tiktok"];

export const mergeBusiness = (defaults: BusinessInfo, o: BusinessOverrides | null | undefined): BusinessInfo =>
  Object.fromEntries(BUSINESS_FIELDS.map((k) => [k, (o?.[k] as string | undefined) || defaults[k]])) as unknown as BusinessInfo;

const SOCIAL_HOSTS: Record<"instagram" | "facebook" | "tiktok", RegExp> = {
  instagram: /^(www\.)?instagram\.com$/,
  facebook: /^(www\.|m\.)?facebook\.com$/,
  tiktok: /^(www\.)?tiktok\.com$/,
};

export function validateBusiness(input: Record<string, unknown>): BusinessOverrides {
  for (const k of Object.keys(input)) if (!BUSINESS_FIELDS.includes(k as keyof BusinessInfo)) throw new SettingsValidationError(k, `Unknown field ${k}`);
  // The address keeps its line breaks; every other field is one line
  const addressRaw = input.address;
  if (addressRaw !== undefined && typeof addressRaw !== "string") throw new SettingsValidationError("address", "Must be text");
  const address = (addressRaw ?? "").split(/\r?\n/).map((l, i) => cleanText(l, `address line ${i + 1}`, 120)).filter(Boolean);
  if (address.length > 4) throw new SettingsValidationError("address", "At most four lines");
  const out: BusinessOverrides = {
    description: cleanText(input.description, "description", 300),
    address: address.join("\n"),
    streetAddress: cleanText(input.streetAddress, "streetAddress", 200),
    phone: cleanText(input.phone, "phone", 30),
    email: cleanText(input.email, "email", 120).toLowerCase(),
    hoursText: cleanText(input.hoursText, "hoursText", 60),
    opens: cleanText(input.opens, "opens", 5),
    closes: cleanText(input.closes, "closes", 5),
    instagram: cleanText(input.instagram, "instagram", 200),
    facebook: cleanText(input.facebook, "facebook", 200),
    tiktok: cleanText(input.tiktok, "tiktok", 200),
  };
  if (out.phone && !/^\+[0-9][0-9 ]{6,20}$/.test(out.phone)) throw new SettingsValidationError("phone", "Use the international format, e.g. +971 55 683 8426");
  if (out.email && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(out.email)) throw new SettingsValidationError("email", "Not a valid email address");
  for (const k of ["opens", "closes"] as const) if (out[k] && !/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(out[k]!)) throw new SettingsValidationError(k, "Use 24-hour time, e.g. 07:00");
  for (const k of ["instagram", "facebook", "tiktok"] as const) {
    const v = out[k];
    if (!v) continue;
    let u: URL;
    try { u = new URL(v); } catch { throw new SettingsValidationError(k, "Not a valid address"); }
    if (u.protocol !== "https:" || !SOCIAL_HOSTS[k].test(u.hostname) || u.username || u.password) throw new SettingsValidationError(k, `Must be an https://${k}.com/… profile address`);
    out[k] = `${u.origin}${u.pathname}`.replace(/\/$/, "");
  }
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v)) as BusinessOverrides;
}

/** tel: link for a displayed phone number. */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
