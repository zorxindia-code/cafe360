// The editor's live SEO checks for one article. Pure module: runs in the browser on every change and
// on the server for the overview. Every result comes from the article itself and the site's other
// articles; nothing is estimated or invented.

import { descriptionOf, seoTitleOf, slugify, type ArticleFields } from "@/lib/journal/article";
import { contentFacts, isInternalHref, type ContentFacts } from "@/lib/journal/content";

export type Level = "pass" | "warn" | "issue";
export type CheckGroup = "Search appearance" | "Content" | "Keywords" | "Images & links" | "Technical";
export interface Check { id: string; group: CheckGroup; level: Level; message: string }

export interface AnalyzeContext {
  siteHost: string;
  /** Other articles: effective titles, descriptions and focus keywords (lowercase). */
  others: { title: string; description: string; keyword: string }[];
  /** Paths that exist on the site: pages, published articles, redirect sources. */
  knownPaths?: Set<string>;
}

export const TITLE_RANGE = [30, 60] as const;
export const DESCRIPTION_RANGE = [70, 160] as const;

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
const count = (hay: string, needle: string) => {
  if (!needle) return 0;
  let n = 0, i = hay.indexOf(needle);
  while (i !== -1) { n++; i = hay.indexOf(needle, i + needle.length); }
  return n;
};

/** Internal links that point to no page of the site (only paths are checked; anchors and files are skipped). */
export function brokenInternalLinks(facts: ContentFacts, siteHost: string, known: Set<string>): string[] {
  const out: string[] = [];
  for (const l of facts.links) {
    if (!isInternalHref(l.href, siteHost) || l.href.startsWith("#")) continue;
    let path: string;
    try { path = l.href.startsWith("/") ? l.href : new URL(l.href).pathname; } catch { continue; }
    path = path.replace(/[?#].*$/, "");
    if (path.length > 1) path = path.replace(/\/+$/, "");
    if (/^\/(media|images|textures)\//.test(path)) continue;
    if (!known.has(path)) out.push(l.href);
  }
  return [...new Set(out)];
}

export function analyzeArticle(f: ArticleFields, ctx: AnalyzeContext, facts: ContentFacts = contentFacts(f.content)): Check[] {
  const out: Check[] = [];
  const add = (id: string, group: CheckGroup, level: Level, message: string) => out.push({ id, group, level, message });

  // ---- search appearance
  const title = seoTitleOf(f);
  if (!title) add("title", "Search appearance", "issue", "Add a title.");
  else if (title.length < TITLE_RANGE[0]) add("title", "Search appearance", "warn", `SEO title is short (${title.length} characters). About ${TITLE_RANGE[0]}–${TITLE_RANGE[1]} describes the article better.`);
  else if (title.length > TITLE_RANGE[1]) add("title", "Search appearance", "warn", `SEO title is ${title.length} characters; Google may cut it after about ${TITLE_RANGE[1]}.`);
  else add("title", "Search appearance", "pass", `SEO title length is good (${title.length} characters).`);
  if (title && ctx.others.some((o) => norm(o.title) === norm(title))) add("title-dup", "Search appearance", "issue", "Another article has the same title. Give each article its own.");

  const desc = descriptionOf(f);
  if (!desc) add("desc", "Search appearance", "issue", "Add a meta description or an excerpt. Search engines show it under the title.");
  else if (desc.length < DESCRIPTION_RANGE[0]) add("desc", "Search appearance", "warn", `Meta description is short (${desc.length} characters). Aim for ${DESCRIPTION_RANGE[0]}–${DESCRIPTION_RANGE[1]}.`);
  else if (desc.length > DESCRIPTION_RANGE[1]) add("desc", "Search appearance", "warn", `Meta description is ${desc.length} characters; it may be cut after about ${DESCRIPTION_RANGE[1]}.`);
  else add("desc", "Search appearance", "pass", `Meta description length is good (${desc.length} characters).`);
  if (desc && ctx.others.some((o) => o.description && norm(o.description) === norm(desc))) add("desc-dup", "Search appearance", "warn", "Another article has the same meta description.");

  if (!f.slug) add("slug", "Search appearance", "issue", "Add an address (slug).");
  else if (f.slug.length > 60) add("slug", "Search appearance", "warn", "The address is long. Shorter addresses are easier to read and share.");
  else add("slug", "Search appearance", "pass", "The address is short and readable.");

  // ---- content
  if (facts.words < 30) add("length", "Content", "issue", `The article has ${facts.words} words. At least 30 are needed to publish.`);
  else if (facts.words < 300) add("length", "Content", "warn", `${facts.words} words. Articles of 300 words or more usually answer a search more fully.`);
  else add("length", "Content", "pass", `${facts.words} words.`);

  const h2 = facts.headings.filter((h) => h.level === 2).length;
  let skipped = false;
  let prev = 1;
  for (const h of facts.headings) { if (h.level > prev + 1) skipped = true; prev = h.level; }
  if (facts.headings.some((h) => !h.text)) add("headings", "Content", "issue", "An empty heading: add its text or turn it back into a paragraph.");
  else if (skipped) add("headings", "Content", "warn", "A heading level is skipped (e.g. H2 straight to H4). Keep the levels in order.");
  else if (!h2 && facts.words >= 300) add("headings", "Content", "warn", "Break the article up with H2 subheadings.");
  else add("headings", "Content", "pass", h2 ? `Heading structure is in order (${facts.headings.length} subheadings).` : "Short article: no subheadings needed.");

  const sentences = facts.text.split(/[.!?]+\s/).filter((s) => s.trim().split(" ").length > 2);
  const avg = sentences.length ? Math.round(facts.words / sentences.length) : 0;
  const longParas = facts.paragraphs.filter((p) => p.split(/\s+/).length > 150).length;
  if (facts.words >= 30 && avg > 25) add("readability", "Content", "warn", `Sentences average ${avg} words. Shorter sentences (under 20) read more easily.`);
  else if (longParas) add("readability", "Content", "warn", `${longParas} paragraph${longParas > 1 ? "s are" : " is"} over 150 words. Split long paragraphs.`);
  else if (facts.words >= 30) add("readability", "Content", "pass", `Easy to read: sentences average ${avg} words.`);

  // ---- keywords
  const kw = norm(f.focusKeyword);
  if (!kw) add("kw", "Keywords", "warn", "Set a focus keyword: the phrase someone would search to find this article.");
  else {
    const text = norm(facts.text);
    const where = [
      ["the SEO title", norm(title).includes(kw)],
      ["the meta description", norm(desc).includes(kw)],
      ["the address", f.slug.includes(slugify(kw))],
      ["the first paragraph", norm(facts.paragraphs[0] ?? "").includes(kw)],
      ["a subheading", facts.headings.some((h) => norm(h.text).includes(kw))],
    ] as const;
    const missing = where.filter(([, ok]) => !ok).map(([w]) => w);
    if (missing.length === 0) add("kw-place", "Keywords", "pass", "The focus keyword is in the title, description, address, first paragraph and a subheading.");
    else add("kw-place", "Keywords", missing.length > 2 ? "issue" : "warn", `The focus keyword is not in ${missing.join(", ")}.`);
    const n = count(text, kw);
    const density = facts.words ? (n * kw.split(" ").length * 100) / facts.words : 0;
    if (n === 0) add("kw-density", "Keywords", "issue", "The focus keyword does not appear in the article text.");
    else if (density > 3) add("kw-density", "Keywords", "warn", `The focus keyword appears ${n} times (${density.toFixed(1)}% of words). Write naturally rather than repeat it.`);
    else add("kw-density", "Keywords", "pass", `The focus keyword appears ${n} time${n > 1 ? "s" : ""} in the text.`);
    if (ctx.others.some((o) => o.keyword && o.keyword === kw)) add("kw-dup", "Keywords", "warn", "Another article targets the same focus keyword; the two may compete in search.");
    const unused = f.secondaryKeywords.filter((k) => !text.includes(norm(k)));
    if (f.secondaryKeywords.length) add("kw2", "Keywords", unused.length ? "warn" : "pass", unused.length ? `Secondary keyword${unused.length > 1 ? "s" : ""} not in the text: ${unused.join(", ")}.` : "Every secondary keyword appears in the text.");
  }

  // ---- images and links
  if (!f.coverImage) add("cover", "Images & links", "issue", "Add a cover image. It is needed to publish and is used when the article is shared.");
  else if (!f.coverAlt) add("cover", "Images & links", "issue", "Describe the cover image (alt text).");
  else add("cover", "Images & links", "pass", "Cover image with alt text.");
  const noAlt = facts.images.filter((i) => !i.alt.trim()).length;
  if (noAlt) add("alt", "Images & links", "issue", `${noAlt} image${noAlt > 1 ? "s" : ""} in the article need${noAlt > 1 ? "" : "s"} alt text.`);
  else if (facts.images.length) add("alt", "Images & links", "pass", `All ${facts.images.length} images in the article have alt text.`);

  const internal = facts.links.filter((l) => isInternalHref(l.href, ctx.siteHost));
  if (!internal.length) add("links", "Images & links", "warn", "No links to other pages of the site. Link to the menu, a related article or Visit Us.");
  else add("links", "Images & links", "pass", `${internal.length} internal link${internal.length > 1 ? "s" : ""}.`);
  if (ctx.knownPaths) {
    const broken = brokenInternalLinks(facts, ctx.siteHost, ctx.knownPaths);
    if (broken.length) add("broken", "Images & links", "issue", `Link${broken.length > 1 ? "s" : ""} to missing page${broken.length > 1 ? "s" : ""}: ${broken.slice(0, 3).join(", ")}${broken.length > 3 ? "…" : ""}.`);
  }
  const insecure = facts.links.filter((l) => l.href.startsWith("http://")).length;
  if (insecure) add("http", "Images & links", "warn", `${insecure} link${insecure > 1 ? "s use" : " uses"} http://. Use https:// where the site supports it.`);

  // ---- technical
  const self = `/blog/${f.slug}`;
  if (f.canonical && !f.canonical.endsWith(self)) add("canonical", "Technical", "warn", "The canonical URL points to another page, so search engines will index that page instead and this article is left out of the sitemap.");
  else add("canonical", "Technical", "pass", "Canonical URL is the article's own address.");
  if (f.noindex) add("noindex", "Technical", "warn", "Noindex is on: once published, the article stays out of search results and the sitemap.");
  else add("noindex", "Technical", "pass", "The article can be indexed once it is published (and the site is open to search engines).");
  const sdMissing = [!f.title && "title", !(f.ogImage || f.coverImage) && "image", !desc && "description"].filter(Boolean);
  if (sdMissing.length) add("schema", "Technical", "issue", `Structured data (BlogPosting) is missing: ${sdMissing.join(", ")}.`);
  else if (f.title.length > 110) add("schema", "Technical", "warn", "The title is over 110 characters; structured data shortens the headline.");
  else add("schema", "Technical", "pass", "Structured data (BlogPosting and breadcrumb) is complete.");

  return out;
}

export const summarize = (checks: Check[]) => ({
  pass: checks.filter((c) => c.level === "pass").length,
  warn: checks.filter((c) => c.level === "warn").length,
  issue: checks.filter((c) => c.level === "issue").length,
});

