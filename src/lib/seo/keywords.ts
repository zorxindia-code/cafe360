// Keyword planning, adapted from PRESS'D SEO Studio's keyword planner. Pure module. The studio keeps
// the plan (which keyword, for which page, in which group, how far along); it never shows search
// volumes, difficulty or rankings, which need an authorised data source such as Search Console.

import { SettingsValidationError, cleanText } from "./pages";

export const KEYWORD_TYPES = ["primary", "secondary", "label"] as const;
export type KeywordType = (typeof KEYWORD_TYPES)[number];
export const KEYWORD_STATUSES = ["planned", "in-progress", "optimized"] as const;
export type KeywordStatus = (typeof KEYWORD_STATUSES)[number];
export const TYPE_LABELS: Record<KeywordType, string> = { primary: "Primary", secondary: "Secondary", label: "Internal label" };
export const STATUS_LABELS: Record<KeywordStatus, string> = { planned: "Planned", "in-progress": "In progress", optimized: "Optimized" };

/** Where a keyword is meant to rank: a main page, an article ("article:<id>") or a new article to write. */
export const PAGE_TARGETS = [
  { id: "page:home", label: "Home", path: "/" },
  { id: "page:menu", label: "Menu", path: "/menu" },
  { id: "page:about", label: "Our Story", path: "/about" },
  { id: "page:journal", label: "Journal", path: "/blog" },
  { id: "page:visit", label: "Visit Us", path: "/visit-us" },
  { id: "new-article", label: "New article (to write)", path: "" },
] as const;

export interface Keyword {
  id: string;
  keyword: string;
  type: KeywordType;
  target: string;
  group: string;
  status: KeywordStatus;
  notes: string;
  updatedAt: string;
  updatedBy: string;
}

export const MAX_KEYWORDS = 1000;
export const normalizeKeyword = (k: string) => k.normalize("NFKC").toLowerCase().replace(/[“”"]/g, "").replace(/\s+/g, " ").trim();

/** Keywords from a pasted list: one per line or comma-separated, duplicates removed. */
export function parseKeywordList(raw: unknown): string[] {
  if (typeof raw !== "string") throw new SettingsValidationError("keywords", "Must be text");
  const list = [...new Set(raw.split(/[\n,]/).map((k) => normalizeKeyword(cleanText(k, "keywords", 80))).filter(Boolean))];
  if (!list.length) throw new SettingsValidationError("keywords", "Enter at least one keyword");
  if (list.length > 50) throw new SettingsValidationError("keywords", "At most 50 at a time");
  return list;
}

export function validateKeywordFields(input: Record<string, unknown>, validTargets: Set<string>): Pick<Keyword, "type" | "target" | "group" | "status" | "notes"> {
  const type = input.type as KeywordType;
  const status = input.status as KeywordStatus;
  const target = cleanText(input.target, "target", 40);
  if (!KEYWORD_TYPES.includes(type)) throw new SettingsValidationError("type", "Unknown type");
  if (!KEYWORD_STATUSES.includes(status)) throw new SettingsValidationError("status", "Unknown status");
  if (target && !validTargets.has(target)) throw new SettingsValidationError("target", "Choose a page or article from the list");
  return { type, status, target, group: cleanText(input.group, "group", 40), notes: cleanText(input.notes, "notes", 300) };
}

/** The same primary keyword aimed at more than one page: those pages would compete in search. */
export function primaryConflicts(list: Keyword[]): Map<string, string[]> {
  const m = new Map<string, string[]>();
  for (const k of list) if (k.type === "primary" && k.target) m.set(k.keyword, [...new Set([...(m.get(k.keyword) ?? []), k.target])]);
  return new Map([...m].filter(([, t]) => t.length > 1));
}

/** Where a keyword actually appears now: article focus or secondary keywords, and page titles and descriptions. */
export type KeywordUse = { where: string; how: string };
export function keywordUses(
  keyword: string,
  articles: { id: string; title: string; focus: string; secondary: string[]; seoTitle: string; description: string }[],
  pages: { label: string; title: string; description: string }[],
): KeywordUse[] {
  const k = normalizeKeyword(keyword);
  const has = (s: string) => normalizeKeyword(s).includes(k);
  const out: KeywordUse[] = [];
  for (const a of articles) {
    if (normalizeKeyword(a.focus) === k) out.push({ where: a.title || "Untitled article", how: "focus keyword" });
    else if (a.secondary.some((s) => normalizeKeyword(s) === k)) out.push({ where: a.title || "Untitled article", how: "secondary keyword" });
    else if (has(a.seoTitle) || has(a.description)) out.push({ where: a.title || "Untitled article", how: "in title or description" });
  }
  for (const p of pages) if (has(p.title) || has(p.description)) out.push({ where: p.label, how: "in title or description" });
  return out;
}
