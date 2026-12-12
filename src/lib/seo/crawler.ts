import "server-only";
import { site } from "@/lib/site";

/**
 * Live crawl of the CAFE360 website, adapted from PRESS'D SEO Studio's crawler: it fetches the site's
 * own pages the way a search engine would and reports what it actually received. Safety:
 *   - the only host it ever requests is the site's own configured address (site.url); there is no
 *     address input, redirects are followed by hand and never off the site, and only http(s);
 *   - the studio, uploaded files, the API and Next.js internals are never requested;
 *   - limits: at most 60 pages, 3 requests at a time, 8 s per request, 1.5 MB per page, 5 redirects
 *     per address and 40 s in all. Pages beyond the limits are reported as not checked.
 * The staging robots.txt blocks everything, so the crawler reads robots.txt and reports it rather
 * than obeying it (it is the site's own audit, not a search engine).
 */

export const CRAWL_LIMITS = { maxPages: 60, concurrency: 3, timeoutMs: 8000, maxBytes: 1_500_000, maxRedirects: 5, budgetMs: 40_000 } as const;
const SKIP = /^\/(studio|seo-studio|media|api|_next|images|textures|fonts)(\/|$)|\.(png|jpe?g|webp|gif|svg|ico|pdf|xml|txt|mp4|webm|woff2?)$/i;

export interface CrawledPage {
  url: string;
  status: number | null;
  error: string | null;
  redirects: { url: string; status: number }[];
  redirectProblem: string | null;
  ms: number | null;
  title: string;
  description: string;
  canonical: string;
  robotsMeta: string;
  xRobotsTag: string;
  h1: number;
  headingSkips: string[];
  imagesMissingAlt: number;
  images: number;
  internalLinks: number;
  foundOn: string | null;
}
export interface CrawlIssue { level: "issue" | "warn"; url: string; message: string }
export interface CrawlReport {
  at: string;
  by: string;
  origin: string;
  durationMs: number;
  robotsTxt: string | null;
  sitemapCount: number;
  pages: CrawledPage[];
  notChecked: number;
  limitReached: string | null;
  issues: CrawlIssue[];
}

const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const attr = (tag: string, name: string) => {
  const m = new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag);
  return m ? decode(m[2] ?? m[3] ?? m[4] ?? "") : null;
};
const metaContent = (html: string, test: (tag: string) => boolean) => {
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) if (test(m[0])) return attr(m[0], "content") ?? "";
  return "";
};

/** What a page says about itself, read from its HTML (no browser, no scripts run). */
export function pageFacts(html: string, pageUrl: URL) {
  const head = html.slice(0, 200_000);
  const body = html.replace(/<(script|style|template|noscript)\b[\s\S]*?<\/\1>/gi, "");
  const title = decode(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(head)?.[1] ?? "");
  const description = metaContent(head, (t) => attr(t, "name")?.toLowerCase() === "description");
  const robotsMeta = metaContent(head, (t) => attr(t, "name")?.toLowerCase() === "robots");
  let canonical = "";
  for (const m of head.matchAll(/<link\b[^>]*>/gi)) if (attr(m[0], "rel")?.toLowerCase() === "canonical") { canonical = attr(m[0], "href") ?? ""; break; }
  const levels = [...body.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));
  const headingSkips: string[] = [];
  levels.forEach((l, i) => { if (i > 0 && l > levels[i - 1] + 1) headingSkips.push(`H${levels[i - 1]} → H${l}`); });
  const imgs = [...body.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  const links: string[] = [];
  for (const m of body.matchAll(/<a\b[^>]*>/gi)) {
    const href = attr(m[0], "href");
    if (!href || /^(mailto:|tel:|javascript:|#)/i.test(href)) continue;
    try {
      const u = new URL(href, pageUrl);
      if (u.origin === pageUrl.origin) { u.hash = ""; links.push(u.toString()); }
    } catch { /* not a link */ }
  }
  return {
    title, description, robotsMeta, canonical,
    h1: levels.filter((l) => l === 1).length,
    headingSkips: [...new Set(headingSkips)],
    images: imgs.length,
    imagesMissingAlt: imgs.filter((t) => attr(t, "alt") === null).length,
    links: [...new Set(links)],
  };
}

async function fetchCapped(url: string, signal: AbortSignal): Promise<{ status: number; location: string | null; type: string; xRobots: string; text: string }> {
  const ctl = new AbortController();
  const onAbort = () => ctl.abort();
  signal.addEventListener("abort", onAbort);
  const timer = setTimeout(() => ctl.abort(), CRAWL_LIMITS.timeoutMs);
  try {
    const res = await fetch(url, { redirect: "manual", signal: ctl.signal, cache: "no-store", headers: { "user-agent": "CAFE360-SEO-Studio-Crawler/1.0", accept: "text/html,*/*;q=0.5" } });
    const type = res.headers.get("content-type") ?? "";
    let text = "";
    if (res.body && type.includes("text/html")) {
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let bytes = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        text += dec.decode(value, { stream: true });
        if (bytes > CRAWL_LIMITS.maxBytes) { await reader.cancel(); break; }
      }
    } else await res.body?.cancel();
    return { status: res.status, location: res.headers.get("location"), type, xRobots: res.headers.get("x-robots-tag") ?? "", text };
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", onAbort);
  }
}

/** Only addresses on the site itself, outside the studio and files. */
export function inScope(raw: string, origin: URL): string | null {
  let u: URL;
  try { u = new URL(raw, origin); } catch { return null; }
  if (u.origin !== origin.origin || (u.protocol !== "https:" && u.protocol !== "http:") || u.username || u.password) return null;
  if (SKIP.test(u.pathname)) return null;
  u.hash = "";
  u.search = "";
  if (u.pathname.length > 1) u.pathname = u.pathname.replace(/\/+$/, "");
  return u.toString();
}

export async function crawlSite(actor: string): Promise<CrawlReport> {
  const origin = new URL(site.url);
  const started = Date.now();
  const budget = new AbortController();
  const budgetTimer = setTimeout(() => budget.abort(), CRAWL_LIMITS.budgetMs);
  const pages: CrawledPage[] = [];
  const seen = new Set<string>();
  const queue: { url: string; foundOn: string | null }[] = [];
  let limitReached: string | null = null;
  const push = (raw: string, foundOn: string | null) => {
    const u = inScope(raw, origin);
    if (!u || seen.has(u)) return;
    seen.add(u);
    queue.push({ url: u, foundOn });
  };

  // Seeds: the homepage, then the sitemap
  push(origin.toString(), null);
  let robotsTxt: string | null = null;
  let sitemapCount = 0;
  try {
    const res = await fetch(new URL("/robots.txt", origin), { cache: "no-store", signal: budget.signal });
    robotsTxt = res.ok ? (await res.text()).slice(0, 4000) : `HTTP ${res.status}`;
    const sm = await fetch(new URL("/sitemap.xml", origin), { cache: "no-store", signal: budget.signal });
    if (sm.ok) {
      const locs = [...(await sm.text()).slice(0, 2_000_000).matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => decode(m[1]));
      sitemapCount = locs.length;
      // Sitemap addresses use the public domain; check them on the address being crawled
      for (const l of locs) { try { const u = new URL(l); push(new URL(u.pathname, origin).toString(), "sitemap.xml"); } catch { /* skip */ } }
    }
  } catch { /* reported below through the pages */ }

  async function crawlOne(job: { url: string; foundOn: string | null }) {
    const p: CrawledPage = { url: job.url, status: null, error: null, redirects: [], redirectProblem: null, ms: null, title: "", description: "", canonical: "", robotsMeta: "", xRobotsTag: "", h1: 0, headingSkips: [], imagesMissingAlt: 0, images: 0, internalLinks: 0, foundOn: job.foundOn };
    pages.push(p);
    let url = job.url;
    const t0 = Date.now();
    try {
      for (let hop = 0; ; hop++) {
        const r = await fetchCapped(url, budget.signal);
        if (r.status >= 300 && r.status < 400 && r.location) {
          p.redirects.push({ url, status: r.status });
          const next = new URL(r.location, url);
          if (next.origin !== origin.origin) { p.redirectProblem = `Redirects off the site to ${next.origin}`; p.status = r.status; break; }
          if (p.redirects.some((h) => h.url === next.toString())) { p.redirectProblem = "Redirect loop"; p.status = r.status; break; }
          if (hop + 1 >= CRAWL_LIMITS.maxRedirects) { p.redirectProblem = "Too many redirects"; p.status = r.status; break; }
          url = next.toString();
          continue;
        }
        p.status = r.status;
        p.xRobotsTag = r.xRobots;
        if (r.status === 200 && r.type.includes("text/html")) {
          const f = pageFacts(r.text, new URL(url));
          Object.assign(p, { title: f.title, description: f.description, canonical: f.canonical, robotsMeta: f.robotsMeta, h1: f.h1, headingSkips: f.headingSkips, images: f.images, imagesMissingAlt: f.imagesMissingAlt, internalLinks: f.links.length });
          for (const l of f.links) push(l, job.url);
        }
        break;
      }
    } catch (e) {
      p.error = budget.signal.aborted ? "Not finished: the scan's time limit was reached" : (e as Error).name === "AbortError" ? "Timed out" : "Could not connect";
    }
    p.ms = Date.now() - t0;
  }

  // Up to three requests at a time, until the page or time limit
  while (queue.length && !budget.signal.aborted) {
    if (pages.length >= CRAWL_LIMITS.maxPages) { limitReached = `${CRAWL_LIMITS.maxPages} pages`; break; }
    const batch = queue.splice(0, Math.min(CRAWL_LIMITS.concurrency, CRAWL_LIMITS.maxPages - pages.length));
    await Promise.all(batch.map(crawlOne));
  }
  if (budget.signal.aborted && !limitReached) limitReached = `${CRAWL_LIMITS.budgetMs / 1000} seconds`;
  clearTimeout(budgetTimer);

  return { at: new Date().toISOString(), by: actor, origin: origin.origin, durationMs: Date.now() - started, robotsTxt, sitemapCount, pages, notChecked: queue.length, limitReached, issues: crawlIssues(pages, origin) };
}

/** Problems found in the pages that were fetched (nothing estimated). */
export function crawlIssues(pages: CrawledPage[], origin: URL): CrawlIssue[] {
  const out: CrawlIssue[] = [];
  const ok = pages.filter((p) => p.status === 200 && !p.redirectProblem);
  const path = (u: string) => u.replace(origin.origin, "") || "/";
  for (const p of pages) {
    const at = path(p.url);
    if (p.error) out.push({ level: "issue", url: at, message: p.error });
    else if (p.redirectProblem) out.push({ level: "issue", url: at, message: p.redirectProblem });
    else if (p.status !== null && p.status >= 400) out.push({ level: "issue", url: at, message: `Broken: HTTP ${p.status}${p.foundOn ? ` (linked from ${p.foundOn === "sitemap.xml" ? "the sitemap" : path(p.foundOn)})` : ""}` });
    else if (p.redirects.length > 1) out.push({ level: "warn", url: at, message: `Redirect chain of ${p.redirects.length} steps` });
  }
  for (const p of ok) {
    const at = path(p.url);
    if (!p.title) out.push({ level: "issue", url: at, message: "Missing <title>" });
    else if (p.title.length > 65) out.push({ level: "warn", url: at, message: `Title is ${p.title.length} characters` });
    if (!p.description) out.push({ level: "issue", url: at, message: "Missing meta description" });
    if (!p.canonical) out.push({ level: "warn", url: at, message: "No canonical link" });
    else {
      try {
        const c = new URL(p.canonical, p.url);
        if (c.pathname.replace(/\/+$/, "") !== new URL(p.url).pathname.replace(/\/+$/, "")) out.push({ level: "warn", url: at, message: `Canonical points to another page: ${c.pathname}` });
      } catch { out.push({ level: "issue", url: at, message: "Invalid canonical link" }); }
    }
    if (p.h1 !== 1) out.push({ level: p.h1 === 0 ? "issue" : "warn", url: at, message: p.h1 === 0 ? "No H1 heading" : `${p.h1} H1 headings` });
    if (p.headingSkips.length) out.push({ level: "warn", url: at, message: `Heading levels skipped: ${p.headingSkips.join(", ")}` });
    if (p.imagesMissingAlt) out.push({ level: "issue", url: at, message: `${p.imagesMissingAlt} image${p.imagesMissingAlt > 1 ? "s" : ""} without an alt attribute` });
  }
  const dup = (key: "title" | "description") => {
    const m = new Map<string, string[]>();
    for (const p of ok) if (p[key]) m.set(p[key], [...(m.get(p[key]) ?? []), path(p.url)]);
    for (const [v, urls] of m) if (urls.length > 1) out.push({ level: "warn", url: urls.join(", "), message: `Same ${key}: “${v.slice(0, 70)}”` });
  };
  dup("title");
  dup("description");
  return out;
}

/** Whether a fetched page may be indexed, and why not. */
export function indexability(p: CrawledPage): string {
  if (p.status !== 200) return "Not indexable (not HTTP 200)";
  const robots = `${p.robotsMeta},${p.xRobotsTag}`.toLowerCase();
  if (robots.includes("noindex")) return "Noindex";
  return "Indexable";
}
