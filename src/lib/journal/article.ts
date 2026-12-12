// Journal articles: the stored fields, validation, visibility and structured data. Pure module
// (no Next, Node or database imports), shared by the studio, the public pages and the checks.
// Adapted from PRESS'D SEO Studio's blog model; CAFE360 keeps its own data and credentials.

import { ContentValidationError, contentFacts, emptyDoc, isAllowedImageSrc, readingMinutes, validateContent, type RichNode } from "./content";

/** What an editor writes. The draft and the published version of an article each hold one. */
export interface ArticleFields {
  title: string;
  slug: string;
  /** Shown on the Journal and under the title. Never the body. */
  excerpt: string;
  content: RichNode;
  coverImage: string;
  coverAlt: string;
  category: string;
  /** Optional: "CAFE360" when empty. */
  author: string;
  /** ISO date-time. Empty until first published, then the moment it went live (editable, never in the future). */
  publishedAt: string;
  seoTitle: string;
  metaDescription: string;
  /** Optional, https on the site's own domain. Empty = the article's own address. */
  canonical: string;
  /** Optional. Empty = the cover image. */
  ogImage: string;
  /** Optional social title and description. Empty = the SEO title and meta description. */
  ogTitle: string;
  ogDescription: string;
  /** Lowercase labels, at most 10. */
  tags: string[];
  /** Shown first on the Journal. */
  featured: boolean;
  /** For the studio's checks only; never shown on the site. */
  focusKeyword: string;
  secondaryKeywords: string[];
  /** Keeps the published article out of search results and the sitemap. */
  noindex: boolean;
}

/**
 * draft        saved, never published (not public)
 * published    the published version is on the Journal
 * unpublished  was published, now taken down (not public; can be published again)
 */
export type ArticleStatus = "draft" | "published" | "unpublished" | "archived";
export const STATUS_LABEL: Record<ArticleStatus, string> = { draft: "Draft", published: "Published", unpublished: "Unpublished", archived: "Archived" };

/** A published article as the public pages see it. */
export interface PublicArticle extends ArticleFields {
  id: string;
  /** When the published version last changed (dateModified). */
  updatedAt: string;
}

export const DEFAULT_AUTHOR = "CAFE360";
export const CATEGORY_SUGGESTIONS = ["Café culture", "Coffee", "Breakfast & brunch", "Wellness", "Nad Al Sheba"];

export function emptyArticle(): ArticleFields {
  return { title: "", slug: "", excerpt: "", content: emptyDoc(), coverImage: "", coverAlt: "", category: "", author: "", publishedAt: "", seoTitle: "", metaDescription: "", canonical: "", ogImage: "", ogTitle: "", ogDescription: "", tags: [], featured: false, focusKeyword: "", secondaryKeywords: [], noindex: false };
}

/** Articles saved before a field existed get its empty value. */
export const withDefaults = (f: Partial<ArticleFields> | null | undefined): ArticleFields => ({ ...emptyArticle(), ...(f ?? {}) });

export class ArticleValidationError extends Error {
  constructor(readonly field: string, message: string) {
    super(message);
  }
}

export function slugify(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/['’]/g, "").replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/g, "");
}
/** Addresses under /blog that an article may not take. */
const RESERVED = new Set(["page", "category", "tag", "feed", "rss", "preview", "search"]);

const UNSAFE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f<>]/;
function text(v: unknown, field: string, max: number, required = false): string {
  if (v === undefined || v === null) v = "";
  if (typeof v !== "string") throw new ArticleValidationError(field, "Must be text");
  if (UNSAFE.test(v)) throw new ArticleValidationError(field, "Angle brackets and control characters are not allowed");
  const s = v.replace(/\s+/g, " ").trim();
  if (required && !s) throw new ArticleValidationError(field, "Required");
  if (s.length > max) throw new ArticleValidationError(field, `At most ${max} characters`);
  return s;
}
function list(v: unknown, field: string, maxItems: number, maxLen: number): string[] {
  if (v === undefined || v === null || v === "") return [];
  const raw = typeof v === "string" ? v.split(",") : v;
  if (!Array.isArray(raw)) throw new ArticleValidationError(field, "Must be a list");
  const out = [...new Set(raw.map((x) => text(x, field, maxLen).toLowerCase()).filter(Boolean))];
  if (out.length > maxItems) throw new ArticleValidationError(field, `At most ${maxItems}`);
  return out;
}
function bool(v: unknown, field: string): boolean {
  if (v === undefined || v === null) return false;
  if (typeof v !== "boolean") throw new ArticleValidationError(field, "Must be on or off");
  return v;
}
function image(v: unknown, field: string): string {
  const s = text(v, field, 300);
  if (s && !isAllowedImageSrc(s)) throw new ArticleValidationError(field, "Upload the image in the studio or choose one already uploaded");
  return s;
}

const KNOWN = new Set(Object.keys(emptyArticle()));

/**
 * Checks and tidies an article. `site` is the public address, for the canonical check.
 * `forPublish` adds what a published article needs: an excerpt, a cover with alt text, a body.
 */
export function validateArticle(input: Record<string, unknown>, site: URL, opts: { forPublish?: boolean; now?: Date } = {}): ArticleFields {
  for (const k of Object.keys(input)) if (!KNOWN.has(k)) throw new ArticleValidationError(k, `Unknown field ${k}`);
  const now = opts.now ?? new Date();
  const title = text(input.title, "title", 140, true);
  const slug = text(input.slug, "slug", 80) || slugify(title);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new ArticleValidationError("slug", "Use lowercase letters, numbers and single hyphens, e.g. coffee-in-nad-al-sheba");
  if (RESERVED.has(slug)) throw new ArticleValidationError("slug", `"${slug}" is reserved: choose another address`);

  let publishedAt = text(input.publishedAt, "publishedAt", 40);
  if (publishedAt) {
    const d = new Date(publishedAt);
    if (Number.isNaN(d.getTime()) || d.getUTCFullYear() < 2020) throw new ArticleValidationError("publishedAt", "Not a valid date");
    if (d.getTime() > now.getTime() + 60 * 60 * 1000) throw new ArticleValidationError("publishedAt", "The publication date cannot be in the future");
    publishedAt = d.toISOString();
  }

  let content: RichNode;
  try {
    content = validateContent(input.content);
  } catch (e) {
    if (e instanceof ContentValidationError) throw new ArticleValidationError("content", e.message);
    throw e;
  }

  let canonical = text(input.canonical, "canonical", 500);
  if (canonical) {
    let u: URL;
    try {
      u = new URL(canonical, site.origin);
    } catch {
      throw new ArticleValidationError("canonical", "Not a valid address");
    }
    if (u.protocol !== "https:" && site.protocol === "https:") throw new ArticleValidationError("canonical", "Must use https");
    if (u.host !== site.host) throw new ArticleValidationError("canonical", `Must be on ${site.host}`);
    if (u.search || u.hash) throw new ArticleValidationError("canonical", "Must not include ? or #");
    canonical = u.toString();
  }

  const out: ArticleFields = {
    title,
    slug,
    excerpt: text(input.excerpt, "excerpt", 320),
    content,
    coverImage: image(input.coverImage, "coverImage"),
    coverAlt: text(input.coverAlt, "coverAlt", 250),
    category: text(input.category, "category", 40),
    author: text(input.author, "author", 80),
    publishedAt,
    seoTitle: text(input.seoTitle, "seoTitle", 70),
    metaDescription: text(input.metaDescription, "metaDescription", 170),
    canonical,
    ogImage: image(input.ogImage, "ogImage"),
    ogTitle: text(input.ogTitle, "ogTitle", 90),
    ogDescription: text(input.ogDescription, "ogDescription", 200),
    tags: list(input.tags, "tags", 10, 30),
    featured: bool(input.featured, "featured"),
    focusKeyword: text(input.focusKeyword, "focusKeyword", 60).toLowerCase(),
    secondaryKeywords: list(input.secondaryKeywords, "secondaryKeywords", 8, 60),
    noindex: bool(input.noindex, "noindex"),
  };

  if (opts.forPublish) {
    if (!out.excerpt) throw new ArticleValidationError("excerpt", "Add an excerpt: it introduces the article on the Journal");
    if (!out.coverImage) throw new ArticleValidationError("coverImage", "Add a cover image");
    if (!out.coverAlt) throw new ArticleValidationError("coverAlt", "Describe the cover image (alt text)");
    const f = contentFacts(out.content);
    if (f.words < 30) throw new ArticleValidationError("content", "The article body is empty or very short");
    if (f.images.some((i) => !i.alt.trim())) throw new ArticleValidationError("content", "Every image in the article needs alt text");
  }
  return out;
}

export const articlePath = (slug: string) => `/blog/${slug}`;
export const readTime = (a: Pick<ArticleFields, "content">) => readingMinutes(contentFacts(a.content).words);
export const authorOf = (a: Pick<ArticleFields, "author">) => a.author || DEFAULT_AUTHOR;
/** Title and description used for search and sharing, with the article's own words as fallback. */
export const seoTitleOf = (a: Pick<ArticleFields, "title" | "seoTitle">) => a.seoTitle || a.title;
export const descriptionOf = (a: Pick<ArticleFields, "excerpt" | "metaDescription">) => a.metaDescription || a.excerpt;

const DUBAI_DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dubai" });
export const formatDate = (iso: string) => (iso ? DUBAI_DATE.format(new Date(iso)) : "");

/** schema.org BlogPosting and BreadcrumbList. The publisher is the café entity the site already describes (#cafe). */
export function articleJsonLd(a: PublicArticle, siteUrl: string) {
  const url = `${siteUrl}${articlePath(a.slug)}`;
  const img = a.ogImage || a.coverImage;
  const author = authorOf(a);
  return [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      headline: a.title.slice(0, 110),
      description: descriptionOf(a) || undefined,
      url,
      mainEntityOfPage: url,
      datePublished: a.publishedAt || a.updatedAt,
      dateModified: a.updatedAt,
      author: author === DEFAULT_AUTHOR ? { "@id": `${siteUrl}/#cafe` } : { "@type": "Person", name: author },
      publisher: { "@id": `${siteUrl}/#cafe` },
      isPartOf: { "@id": `${siteUrl}/#website` },
      inLanguage: "en-AE",
      wordCount: contentFacts(a.content).words,
      ...(img ? { image: [`${siteUrl}${img}`] } : {}),
      ...(a.category ? { articleSection: a.category } : {}),
      ...(a.tags?.length ? { keywords: a.tags.join(", ") } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
        { "@type": "ListItem", position: 2, name: "Journal", item: `${siteUrl}/blog` },
        { "@type": "ListItem", position: 3, name: a.title, item: url },
      ],
    },
  ];
}

/** JSON for a <script type="application/ld+json">, with `<` escaped. */
export const safeJsonLd = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c");
