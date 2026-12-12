import en from "@/locales/en.json";

/**
 * The menu's languages (the twelve PRESS'D offered), and how their text is found.
 *
 * Every translation is keyed by a stable ID: category slug, subcategory ID, product ID, option slug,
 * interface key. English is the fallback for anything a language lacks, so a raw key never shows.
 * Only the menu page is translated; the rest of the site stays in English.
 */
export type LocaleCode = "en" | "it" | "ar" | "zh-CN" | "fr" | "es-MX" | "ko" | "tr" | "ja" | "ru" | "ml" | "hi";
export type LocaleMeta = { code: LocaleCode; englishName: string; nativeName: string; dir: "ltr" | "rtl" };

export const LOCALES: readonly LocaleMeta[] = [
  { code: "en", englishName: "English", nativeName: "English", dir: "ltr" },
  { code: "ar", englishName: "Arabic", nativeName: "العربية", dir: "rtl" },
  { code: "hi", englishName: "Hindi", nativeName: "हिन्दी", dir: "ltr" },
  { code: "ml", englishName: "Malayalam", nativeName: "മലയാളം", dir: "ltr" },
  { code: "ru", englishName: "Russian", nativeName: "Русский", dir: "ltr" },
  { code: "zh-CN", englishName: "Chinese (Simplified)", nativeName: "简体中文", dir: "ltr" },
  { code: "fr", englishName: "French", nativeName: "Français", dir: "ltr" },
  { code: "it", englishName: "Italian", nativeName: "Italiano", dir: "ltr" },
  { code: "es-MX", englishName: "Spanish (Mexico)", nativeName: "Español (México)", dir: "ltr" },
  { code: "tr", englishName: "Turkish", nativeName: "Türkçe", dir: "ltr" },
  { code: "ko", englishName: "Korean", nativeName: "한국어", dir: "ltr" },
  { code: "ja", englishName: "Japanese", nativeName: "日本語", dir: "ltr" },
];
export const DEFAULT_LOCALE: LocaleCode = "en";
export const isLocale = (v: unknown): v is LocaleCode => typeof v === "string" && LOCALES.some((l) => l.code === v);
export const localeMeta = (code: LocaleCode) => LOCALES.find((l) => l.code === code) ?? LOCALES[0];

export type ProductText = { name?: string; description?: string; ingredients?: string[] };
export type Dict = {
  categories: Record<string, string>;
  categoryTaglines: Record<string, string>;
  subcategories: Record<string, string>;
  customization: Record<string, Record<string, string>>;
  products: Record<string, ProductText>;
  ui: Record<string, string>;
};
export type UiKey = keyof typeof en.ui;
export const english = en as Dict;

/** Each language is its own file, fetched only when chosen */
const loaders: Record<Exclude<LocaleCode, "en">, () => Promise<{ default: unknown }>> = {
  it: () => import("@/locales/it.json"),
  ar: () => import("@/locales/ar.json"),
  "zh-CN": () => import("@/locales/zh-CN.json"),
  fr: () => import("@/locales/fr.json"),
  "es-MX": () => import("@/locales/es-MX.json"),
  ko: () => import("@/locales/ko.json"),
  tr: () => import("@/locales/tr.json"),
  ja: () => import("@/locales/ja.json"),
  ru: () => import("@/locales/ru.json"),
  ml: () => import("@/locales/ml.json"),
  hi: () => import("@/locales/hi.json"),
};
const cache = new Map<LocaleCode, Dict>([["en", english]]);
export const cachedDict = (code: LocaleCode) => cache.get(code);
export async function loadDict(code: LocaleCode): Promise<Dict> {
  const hit = cache.get(code);
  if (hit) return hit;
  const dict = (await loaders[code as Exclude<LocaleCode, "en">]()).default as Dict;
  cache.set(code, dict);
  return dict;
}

/** Option names become slugs the same way PRESS'D keyed them: "Decaf (Colombia)" is decaf-colombia */
export const optionSlug = (name: string) => name.toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Text lookups for one language, each falling back to English (and then to the data itself) */
export function textsFor(dict: Dict) {
  const ui = (key: UiKey, vars?: Record<string, string | number>) => {
    let s = dict.ui[key] ?? english.ui[key] ?? "";
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
    return s;
  };
  return {
    ui,
    category: (slug: string, fallback = "") => dict.categories[slug] ?? english.categories[slug] ?? fallback,
    subcategory: (id: string, fallback = "") => dict.subcategories[id] ?? english.subcategories[id] ?? fallback,
    tagline: (slug: string) => dict.categoryTaglines?.[slug] ?? english.categoryTaglines?.[slug] ?? "",
    option: (group: string, name: string) => dict.customization[group]?.[optionSlug(name)] ?? name,
    product: <P extends { id: string; name: string; description: string; ingredients?: string[] }>(p: P) => {
      const t = dict.products[p.id];
      return { name: t?.name ?? p.name, description: t?.description ?? p.description, ingredients: p.ingredients?.length ? (t?.ingredients ?? p.ingredients) : undefined };
    },
    count: (n: number) => (n === 1 ? ui("itemCount") : ui("itemsCount", { n })),
  };
}
export type Texts = ReturnType<typeof textsFor>;
