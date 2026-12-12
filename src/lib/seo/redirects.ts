// Redirects managed in the studio. Pure module: the rules for what may redirect where. A redirect
// only ever applies to an address that has no page of its own (an old article address, an old link
// elsewhere); the site's pages, the studio and its files can never be redirected.

import { SettingsValidationError, cleanText } from "./pages";

export interface Redirect {
  from: string;
  /** A path on this site or an https:// address. */
  to: string;
  /** 308 when true (moved for good), 307 otherwise. */
  permanent: boolean;
  note: string;
  /** Added by the studio when a published article's address changed. */
  auto: boolean;
  at: string;
  by: string;
}

export const MAX_REDIRECTS = 500;
const PATH = /^\/[A-Za-z0-9\-._~/%]*$/;
const FIXED = new Set(["/", "/menu", "/about", "/blog", "/visit-us", "/locations", "/seo-studio", "/sitemap.xml", "/robots.txt", "/favicon.ico", "/icon.png", "/apple-icon.png"]);
const FIXED_PREFIX = ["/studio", "/media/", "/api/", "/_next/", "/images/", "/textures/", "/fonts/"];

export function normalizePath(raw: string): string {
  let p = raw.trim();
  if (p.length > 1) p = p.replace(/\/+$/, "");
  return p;
}

/** True for addresses that belong to the site itself and so may not be a redirect's source. */
export const isProtectedSource = (path: string, liveArticlePaths: Set<string>) =>
  FIXED.has(path) || FIXED_PREFIX.some((p) => path === p.replace(/\/$/, "") || path.startsWith(p)) || liveArticlePaths.has(path);

function cleanSource(v: unknown): string {
  const p = normalizePath(cleanText(v, "from", 200));
  if (!p) throw new SettingsValidationError("from", "Enter the old address, e.g. /blog/old-article");
  if (!PATH.test(p) || p.includes("//") || p.includes("..")) throw new SettingsValidationError("from", "Use a path on this site, starting with /, without ? or #");
  return p;
}

function cleanDestination(v: unknown, siteHost: string): string {
  const raw = cleanText(v, "to", 500);
  if (!raw) throw new SettingsValidationError("to", "Enter where it should go");
  if (raw.startsWith("/")) {
    const [path, rest] = [normalizePath(raw.replace(/[?#].*$/, "")), raw.match(/[?#].*$/)?.[0] ?? ""];
    if (!PATH.test(path) || path.includes("//") || path.includes("..")) throw new SettingsValidationError("to", "Not a valid path on this site");
    return path + rest;
  }
  let u: URL;
  try { u = new URL(raw); } catch { throw new SettingsValidationError("to", "Use a /path on this site or an https:// address"); }
  if (u.protocol !== "https:" || u.username || u.password) throw new SettingsValidationError("to", "Only https:// addresses");
  // An address on this site is stored as a path, so loops can be checked
  if (u.hostname.replace(/^www\./, "") === siteHost.replace(/^www\./, "")) return normalizePath(u.pathname) + u.search + u.hash;
  return u.toString();
}

const pathOf = (to: string) => (to.startsWith("/") ? normalizePath(to.replace(/[?#].*$/, "")) : null);

/**
 * Adds or replaces (same source) one redirect after checking it against the rest: no protected
 * source, no redirect to itself, no loops, and no chains (it must point to the final address).
 */
export function upsertRedirect(list: Redirect[], input: Record<string, unknown>, ctx: { siteHost: string; liveArticlePaths: Set<string>; actor: string; now?: Date }): Redirect[] {
  const from = cleanSource(input.from);
  const to = cleanDestination(input.to, ctx.siteHost);
  if (isProtectedSource(from, ctx.liveArticlePaths)) throw new SettingsValidationError("from", `${from} is a page of the site and cannot be redirected`);
  const target = pathOf(to);
  if (target === from) throw new SettingsValidationError("to", "A redirect cannot point to itself");
  const others = list.filter((r) => r.from !== from);
  if (target && others.some((r) => r.from === target)) throw new SettingsValidationError("to", `${target} is itself redirected. Point straight to its final address to avoid a chain.`);
  if (others.some((r) => pathOf(r.to) === from)) throw new SettingsValidationError("from", `Another redirect points to ${from}. Change that one first, so there is no chain or loop.`);
  if (others.length >= MAX_REDIRECTS) throw new SettingsValidationError("from", `At most ${MAX_REDIRECTS} redirects`);
  const r: Redirect = {
    from, to, permanent: input.permanent !== false, note: cleanText(input.note, "note", 140),
    auto: false, at: (ctx.now ?? new Date()).toISOString(), by: ctx.actor,
  };
  return [...others, r].sort((a, b) => a.from.localeCompare(b.from));
}

/**
 * When a published article moves from oldPath to newPath: redirect the old address, point any
 * redirect to the old address straight at the new one, and drop a redirect from the new address
 * (it now has a page).
 */
export function followMove(list: Redirect[], oldPath: string, newPath: string, actor: string, now = new Date()): Redirect[] {
  const kept = list
    .filter((r) => r.from !== newPath && r.from !== oldPath)
    .map((r) => (pathOf(r.to) === oldPath ? { ...r, to: newPath } : r));
  return [...kept, { from: oldPath, to: newPath, permanent: true, note: "Article address changed", auto: true, at: now.toISOString(), by: actor }].sort((a, b) => a.from.localeCompare(b.from));
}

/** Problems in a saved list (e.g. an article later published at a redirected address). */
export function redirectIssues(list: Redirect[], liveArticlePaths: Set<string>): { from: string; message: string }[] {
  const out: { from: string; message: string }[] = [];
  const sources = new Map(list.map((r) => [r.from, r]));
  for (const r of list) {
    if (isProtectedSource(r.from, liveArticlePaths)) out.push({ from: r.from, message: "This address now has its own page, so the redirect is ignored" });
    const t = pathOf(r.to);
    if (t && sources.has(t)) {
      const seen = new Set([r.from]);
      let cur: string | null = t;
      while (cur && sources.has(cur) && !seen.has(cur)) { seen.add(cur); cur = pathOf(sources.get(cur)!.to); }
      out.push({ from: r.from, message: cur && seen.has(cur) ? "Redirect loop" : "Redirect chain: point it straight to the final address" });
    }
  }
  return out;
}

export const findRedirect = (list: Redirect[], path: string) => list.find((r) => r.from === normalizePath(path)) ?? null;
