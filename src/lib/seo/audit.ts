import "server-only";
import { articlePath, descriptionOf, seoTitleOf } from "@/lib/journal/article";
import { contentFacts } from "@/lib/journal/content";
import { listArticles, listMedia, type StudioArticle } from "@/lib/journal/store";
import { site } from "@/lib/site";
import { DESCRIPTION_RANGE, TITLE_RANGE, analyzeArticle, brokenInternalLinks, summarize, type AnalyzeContext, type Check } from "./analyze";
import { PAGES, effectivePageSeo } from "./pages";
import { redirectIssues } from "./redirects";
import { business, readSetting } from "./settings";

/**
 * The studio's site checks, measured from the stored articles, page settings, redirects and media.
 * Nothing is estimated: search traffic and rankings need Search Console (see the Analytics screen).
 */
export type Finding = { level: "issue" | "warn"; area: string; message: string; href?: string };

export const SITE_PAGES = ["/", "/menu", "/about", "/blog", "/visit-us"];

/** What each article's checks need to know about the others and the site. */
export function analyzeContext(all: StudioArticle[], redirectSources: string[], excludeId?: string): AnalyzeContext {
  const live = all.filter((a) => a.status === "published" && a.live);
  return {
    siteHost: new URL(site.url).host,
    others: all.filter((a) => a.id !== excludeId && a.status !== "archived").map((a) => ({ title: seoTitleOf(a.draft), description: descriptionOf(a.draft), keyword: a.draft.focusKeyword })),
    knownPaths: new Set([...SITE_PAGES, "/locations", ...live.map((a) => articlePath(a.live!.slug)), ...redirectSources]),
  };
}

export async function siteAudit() {
  const [all, pages, redirects, media, biz] = await Promise.all([listArticles(), readSetting("pages"), readSetting("redirects"), listMedia(), business()]);
  const ctx = analyzeContext(all, redirects.map((r) => r.from));
  const published = all.filter((a) => a.status === "published" && a.live);
  const counts = {
    published: published.length,
    draft: all.filter((a) => a.status === "draft").length,
    unpublished: all.filter((a) => a.status === "unpublished").length,
    archived: all.filter((a) => a.status === "archived").length,
    changed: published.filter((a) => a.changed).length,
  };

  const findings: Finding[] = [];
  const checks: Check[] = [];

  // Published articles: the version visitors see
  const perArticle = published.map((a) => {
    const c = analyzeArticle(a.live!, analyzeContext(all, redirects.map((r) => r.from), a.id));
    checks.push(...c);
    return { a, summary: summarize(c), checks: c };
  });
  for (const { a, checks: c } of perArticle) {
    for (const x of c.filter((x) => x.level === "issue")) findings.push({ level: "issue", area: `Article: ${a.live!.title}`, message: x.message, href: `/studio/articles/${a.id}` });
  }

  // Missing metadata and alt text across all working articles (drafts too: they are about to go live)
  const working = all.filter((a) => a.status !== "archived");
  const missingMeta = working.filter((a) => !a.draft.metaDescription && !a.draft.excerpt).length + working.filter((a) => !a.draft.seoTitle && !a.draft.title).length;
  const missingAlt = {
    covers: working.filter((a) => a.draft.coverImage && !a.draft.coverAlt).length,
    body: working.reduce((n, a) => n + contentFacts(a.draft.content).images.filter((i) => !i.alt.trim()).length, 0),
    library: media.filter((m) => !m.alt).length,
  };

  // Broken internal links in published articles
  const broken = published.flatMap((a) => brokenInternalLinks(contentFacts(a.live!.content), ctx.siteHost, ctx.knownPaths!).map((href) => ({ id: a.id, title: a.live!.title, href })));

  // Page SEO
  const pageRows = PAGES.map((p) => {
    const s = effectivePageSeo(p.key, pages);
    const title = p.key === "home" ? s.title : `${s.title} | CAFE360`;
    const pc: Check[] = [
      { id: `${p.key}-t`, group: "Search appearance", level: title.length > TITLE_RANGE[1] ? "warn" : "pass", message: `${p.label}: title ${title.length} characters` },
      { id: `${p.key}-d`, group: "Search appearance", level: s.description.length < DESCRIPTION_RANGE[0] || s.description.length > DESCRIPTION_RANGE[1] ? "warn" : "pass", message: `${p.label}: description ${s.description.length} characters` },
    ];
    checks.push(...pc);
    for (const c of pc.filter((c) => c.level !== "pass")) findings.push({ level: "warn", area: `Page: ${p.label}`, message: c.message, href: "/studio/pages" });
    if (s.noindex) findings.push({ level: "warn", area: `Page: ${p.label}`, message: "Marked noindex in the studio", href: "/studio/pages" });
    return { ...p, seo: s, overridden: !!pages[p.key] && Object.values(pages[p.key]!).some(Boolean), titleShown: title };
  });

  // Duplicate titles and descriptions across pages and published articles
  const seen = new Map<string, string[]>();
  const note = (k: string, who: string) => seen.set(k, [...(seen.get(k) ?? []), who]);
  for (const r of pageRows) { note(`t:${r.titleShown.toLowerCase()}`, r.label); note(`d:${r.seo.description.toLowerCase()}`, r.label); }
  for (const { a } of perArticle) { note(`t:${`${seoTitleOf(a.live!)} | CAFE360`.toLowerCase()}`, a.live!.title); const d = descriptionOf(a.live!); if (d) note(`d:${d.toLowerCase()}`, a.live!.title); }
  const duplicates = [...seen.entries()].filter(([, v]) => v.length > 1).map(([k, v]) => ({ kind: k.startsWith("t:") ? "title" : "description", who: v }));
  for (const d of duplicates) findings.push({ level: "issue", area: "Duplicate metadata", message: `Same ${d.kind}: ${d.who.join(", ")}` });

  // Redirects
  const livePaths = new Set(published.map((a) => articlePath(a.live!.slug)));
  const rIssues = redirectIssues(redirects, livePaths);
  for (const r of rIssues) findings.push({ level: "issue", area: "Redirects", message: `${r.from}: ${r.message}`, href: "/studio/technical#redirects" });

  // Local business structured data
  const b = biz.info;
  const schemaMissing = [!b.address && "address", !b.phone && "phone", !b.opens && "opening hours"].filter(Boolean) as string[];
  if (schemaMissing.length) findings.push({ level: "issue", area: "Local SEO", message: `Business structured data is missing: ${schemaMissing.join(", ")}`, href: "/studio/local" });
  if (!b.description) findings.push({ level: "warn", area: "Local SEO", message: "Add a short business description for search engines", href: "/studio/local" });
  if (!biz.socials.length) findings.push({ level: "warn", area: "Local SEO", message: "No social profiles are linked yet (sameAs)", href: "/studio/local" });
  if (broken.length) for (const x of broken) findings.push({ level: "issue", area: `Article: ${x.title}`, message: `Broken internal link ${x.href}`, href: `/studio/articles/${x.id}` });
  if (missingAlt.library) findings.push({ level: "warn", area: "Media", message: `${missingAlt.library} image${missingAlt.library > 1 ? "s" : ""} in the library without alt text`, href: "/studio/media" });

  const s = summarize(checks);
  return {
    counts, findings, perArticle, pageRows, duplicates, broken, missingMeta, missingAlt, redirects, redirectIssues: rIssues,
    health: { passed: s.pass, total: checks.length },
    indexable: site.indexable,
    mediaCount: media.length,
  };
}
