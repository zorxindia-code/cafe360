// Page SEO for the site's fixed pages. Pure module: the defaults (what the pages said before the
// studio) and the checks for what the studio may change. Only these fields can be changed; the
// address (canonical), headings and page content stay in the code.

import { isAllowedImageSrc } from "@/lib/journal/content";

export type PageKey = "home" | "menu" | "about" | "journal" | "visit";
export interface PageSeo {
  /** The page title. For the homepage it is the whole title; elsewhere "| CAFE360" is added. */
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  /** An uploaded image (/media/…) or empty for the site's shared image. */
  ogImage: string;
  /** Keep this page out of search results (never needed for these pages; there for completeness). */
  noindex: boolean;
}
export type PageSeoOverrides = Partial<Record<PageKey, Partial<PageSeo>>>;

export const PAGES: { key: PageKey; label: string; path: string; defaults: Pick<PageSeo, "title" | "description"> }[] = [
  { key: "home", label: "Home", path: "/", defaults: { title: "CAFE360 | Cafe in Nad Al Sheba, Dubai", description: "CAFE360 is a cafe in Nad Al Sheba, Dubai: breakfast, bowls, sandwiches, coffee, protein shakes, smoothies and fresh juices. Open daily 7:00 AM to 11:00 PM." } },
  { key: "menu", label: "Menu", path: "/menu", defaults: { title: "Menu", description: "Bowls, pancakes, sandwiches, coffee, juices and smoothies at CAFE360, with prices in AED." } },
  { key: "about", label: "Our Story", path: "/about", defaults: { title: "Our Story", description: "CAFE360 is a modern wellness café in Nad Al Sheba 1, Dubai: specialty coffee, breakfast and brunch, and a work-friendly, pet-friendly space for everyday moments." } },
  { key: "journal", label: "Journal", path: "/blog", defaults: { title: "Journal", description: "Stories from CAFE360 in Nad Al Sheba 1, Dubai: café culture, specialty coffee, breakfast and brunch, and everyday moments." } },
  { key: "visit", label: "Visit Us", path: "/visit-us", defaults: { title: "Visit Us", description: "Find CAFE360 at Muscat St, Nad Al Sheba 1, Dubai. Open 7:00 AM to 11:00 PM. Phone +971 55 683 8426." } },
];
export const pageByKey = (k: PageKey) => PAGES.find((p) => p.key === k)!;

/** What the page uses: the studio's value where one is set, otherwise the default. */
export function effectivePageSeo(key: PageKey, o: PageSeoOverrides | null | undefined): PageSeo {
  const d = pageByKey(key).defaults;
  const v = o?.[key] ?? {};
  return {
    title: v.title || d.title,
    description: v.description || d.description,
    ogTitle: v.ogTitle || "",
    ogDescription: v.ogDescription || "",
    ogImage: v.ogImage || "",
    noindex: v.noindex === true,
  };
}

export class SettingsValidationError extends Error {
  constructor(readonly field: string, message: string) { super(message); }
}

const UNSAFE = /[\u0000-\u001f\u007f<>]/;
export function cleanText(v: unknown, field: string, max: number): string {
  if (v === undefined || v === null) return "";
  if (typeof v !== "string") throw new SettingsValidationError(field, "Must be text");
  if (UNSAFE.test(v)) throw new SettingsValidationError(field, "Angle brackets and control characters are not allowed");
  const s = v.replace(/\s+/g, " ").trim();
  if (s.length > max) throw new SettingsValidationError(field, `At most ${max} characters`);
  return s;
}

/** Checks one page's fields. Empty text means "use the default". */
export function validatePageSeo(input: Record<string, unknown>): Partial<PageSeo> {
  const known = new Set(["title", "description", "ogTitle", "ogDescription", "ogImage", "noindex"]);
  for (const k of Object.keys(input)) if (!known.has(k)) throw new SettingsValidationError(k, `Unknown field ${k}`);
  const ogImage = cleanText(input.ogImage, "ogImage", 300);
  if (ogImage && !isAllowedImageSrc(ogImage)) throw new SettingsValidationError("ogImage", "Choose an uploaded image");
  if (input.noindex !== undefined && typeof input.noindex !== "boolean") throw new SettingsValidationError("noindex", "Must be on or off");
  return {
    title: cleanText(input.title, "title", 70),
    description: cleanText(input.description, "description", 170),
    ogTitle: cleanText(input.ogTitle, "ogTitle", 90),
    ogDescription: cleanText(input.ogDescription, "ogDescription", 200),
    ogImage,
    noindex: input.noindex === true,
  };
}
