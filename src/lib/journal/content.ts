// Article body: a strict allow-list over the editor's JSON (TipTap/ProseMirror shape), adapted from
// SEO Studio. Pure module, shared by the server (validation), the public renderer and the studio.
// Only the nodes, marks and attributes listed here are kept; anything else is refused, so a stored
// article can never carry raw HTML, scripts, event handlers, styles or unsafe links.

export interface RichMark {
  type: "bold" | "italic" | "underline" | "link";
  attrs?: { href: string };
}

export interface RichNode {
  type: string;
  attrs?: Record<string, string | number | null>;
  content?: RichNode[];
  marks?: RichMark[];
  text?: string;
}

export class ContentValidationError extends Error {}

export const MAX_CONTENT_BYTES = 600_000;
const MAX_NODES = 20_000;
const MAX_DEPTH = 24;
const UNSAFE_TEXT = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

/** Uploaded images (/media/<id>.<ext>) and the site's own photos (/images/…). */
export const MEDIA_SRC = /^\/media\/[0-9a-f]{24}\.(jpg|png|webp|gif)$/;
export const SITE_IMAGE_SRC = /^\/images\/[a-z0-9][a-z0-9/_-]*\.(webp|png|jpg|jpeg)$/;
export const isAllowedImageSrc = (src: unknown): src is string => typeof src === "string" && (MEDIA_SRC.test(src) || (SITE_IMAGE_SRC.test(src) && !src.includes("..")));

/** Links: https/http, site paths (/…), in-page anchors (#…), mailto: and tel:. Nothing else. */
export function safeHref(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const href = raw.trim();
  if (/^tel:\+?[0-9 ()-]{3,30}$/i.test(href)) return `tel:${href.slice(4).replace(/[^\d+]/g, "")}`;
  if (!href || href.length > 2000 || /[\s<>"'`]/.test(href)) return null;
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  if (href.startsWith("#")) return /^#[A-Za-z0-9_-]{1,80}$/.test(href) ? href : null;
  if (/^mailto:[^@\s]+@[^@\s]+$/i.test(href)) return href;
  try {
    const u = new URL(href);
    if ((u.protocol === "https:" || u.protocol === "http:") && !u.username && !u.password) return u.toString();
  } catch {
    /* not a URL */
  }
  return null;
}

export function isInternalHref(href: string, siteHost: string): boolean {
  if (href.startsWith("/") || href.startsWith("#")) return true;
  try {
    return new URL(href).hostname.replace(/^www\./, "") === siteHost.replace(/^www\./, "");
  } catch {
    return false;
  }
}

type Children = "block" | "inline" | "listItem" | "row" | "cell" | "none";
type Rule = { children: Children; attrs: (a: Record<string, unknown>) => Record<string, string | number | null> | undefined };

const shortText = (v: unknown, max: number, field: string) => {
  if (v === undefined || v === null || v === "") return null;
  if (typeof v !== "string") throw new ContentValidationError(`${field} must be text`);
  if (UNSAFE_TEXT.test(v) || /[<>]/.test(v)) throw new ContentValidationError(`${field}: angle brackets and control characters are not allowed`);
  const s = v.replace(/\s+/g, " ").trim();
  if (s.length > max) throw new ContentValidationError(`${field}: at most ${max} characters`);
  return s || null;
};

const BLOCKS: Record<string, Rule> = {
  paragraph: { children: "inline", attrs: () => undefined },
  heading: {
    children: "inline",
    attrs: (a) => {
      const level = Number(a.level);
      if (![2, 3, 4].includes(level)) throw new ContentValidationError("Headings must be H2–H4 (the article title is the page's only H1)");
      return { level };
    },
  },
  blockquote: { children: "block", attrs: () => undefined },
  bulletList: { children: "listItem", attrs: () => undefined },
  orderedList: {
    children: "listItem",
    attrs: (a) => {
      const start = Number(a.start ?? 1);
      return Number.isInteger(start) && start > 1 && start < 100_000 ? { start } : undefined;
    },
  },
  horizontalRule: { children: "none", attrs: () => undefined },
  image: {
    children: "none",
    attrs: (a) => {
      if (!isAllowedImageSrc(a.src)) throw new ContentValidationError("Images must be uploaded in the studio or be one of the site's photos");
      const dim = (v: unknown) => { const n = Number(v); return Number.isInteger(n) && n > 0 && n <= 20_000 ? n : null; };
      const width = dim(a.width), height = dim(a.height);
      return { src: a.src as string, alt: shortText(a.alt, 250, "Image alt text") ?? "", title: shortText(a.title, 300, "Image caption"), ...(width && height ? { width, height } : {}) };
    },
  },
};
BLOCKS.table = { children: "row", attrs: () => undefined };
BLOCKS.cta = {
  children: "none",
  attrs: (a) => {
    const label = shortText(a.label, 60, "Button text");
    if (!label) throw new ContentValidationError("A call-to-action button needs its text");
    const href = safeHref(a.href);
    if (!href) throw new ContentValidationError("A call-to-action button needs a link: https://, a /path on this site, mailto: or tel:");
    return { label, href };
  },
};
const LIST_ITEM: Rule = { children: "block", attrs: () => undefined };
const ROW: Rule = { children: "cell", attrs: () => undefined };
const span = (v: unknown) => { const n = Number(v ?? 1); return Number.isInteger(n) && n > 1 && n <= 20 ? n : null; };
const CELL: Rule = {
  children: "block",
  attrs: (a) => {
    const out: Record<string, number> = {};
    const c = span(a.colspan), r = span(a.rowspan);
    if (c) out.colspan = c;
    if (r) out.rowspan = r;
    return Object.keys(out).length ? out : undefined;
  },
};

function cleanMarks(marks: unknown): RichMark[] | undefined {
  if (marks === undefined) return undefined;
  if (!Array.isArray(marks)) throw new ContentValidationError("Invalid text formatting");
  const out: RichMark[] = [];
  for (const m of marks) {
    const type = (m as { type?: unknown })?.type;
    if (type === "bold" || type === "italic" || type === "underline") out.push({ type });
    else if (type === "link") {
      const raw = (m as { attrs?: { href?: unknown } }).attrs?.href;
      const href = safeHref(raw);
      if (!href) throw new ContentValidationError(`Link "${String(raw ?? "").slice(0, 60)}" is not allowed: use https://, a /path on this site, mailto: or tel:`);
      out.push({ type: "link", attrs: { href } });
    } else throw new ContentValidationError(`Formatting "${String(type)}" is not supported`);
  }
  return out.length ? out : undefined;
}

function cleanNode(raw: unknown, allowed: Children, ctx: { count: number }, depth: number): RichNode {
  if (depth > MAX_DEPTH) throw new ContentValidationError("Content is nested too deeply");
  if (++ctx.count > MAX_NODES) throw new ContentValidationError("Article is too long");
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new ContentValidationError("Invalid content");
  const n = raw as Record<string, unknown>;
  const type = n.type;
  if (typeof type !== "string") throw new ContentValidationError("Invalid content");

  if (allowed === "inline") {
    if (type === "text") {
      if (typeof n.text !== "string" || !n.text) throw new ContentValidationError("Invalid text");
      if (UNSAFE_TEXT.test(n.text)) throw new ContentValidationError("Control characters are not allowed");
      const marks = cleanMarks(n.marks);
      return marks ? { type, text: n.text, marks } : { type, text: n.text };
    }
    if (type === "hardBreak") return { type };
    throw new ContentValidationError(`"${type}" cannot appear inside a paragraph or heading`);
  }
  const rule = allowed === "block" ? (Object.hasOwn(BLOCKS, type) ? BLOCKS[type] : undefined)
    : allowed === "listItem" && type === "listItem" ? LIST_ITEM
    : allowed === "row" && type === "tableRow" ? ROW
    : allowed === "cell" && (type === "tableCell" || type === "tableHeader") ? CELL
    : undefined;
  if (!rule) throw new ContentValidationError(`"${type}" is not allowed here`);
  const attrs = rule.attrs((n.attrs as Record<string, unknown> | undefined) ?? {});
  const out: RichNode = { type };
  if (attrs && Object.keys(attrs).length) out.attrs = attrs;
  if (rule.children !== "none") {
    const kids = n.content === undefined ? [] : n.content;
    if (!Array.isArray(kids)) throw new ContentValidationError("Invalid content");
    const content = kids.map((k) => cleanNode(k, rule.children, ctx, depth + 1));
    if (content.length) out.content = content;
    else if (rule.children === "block") out.content = [{ type: "paragraph" }];
  }
  if ((type === "bulletList" || type === "orderedList") && !out.content?.length) throw new ContentValidationError("Empty list");
  if (type === "table" && !out.content?.length) throw new ContentValidationError("Empty table");
  if (type === "tableRow" && !out.content?.length) throw new ContentValidationError("Empty table row");
  return out;
}

/** Validates and normalises an article body. */
export function validateContent(raw: unknown): RichNode {
  if (raw === undefined || raw === null) return emptyDoc();
  if (JSON.stringify(raw).length > MAX_CONTENT_BYTES) throw new ContentValidationError(`Article body is larger than ${Math.round(MAX_CONTENT_BYTES / 1000)} KB`);
  const d = raw as Record<string, unknown>;
  if (d.type !== "doc") throw new ContentValidationError("Invalid content");
  const kids = d.content === undefined ? [] : d.content;
  if (!Array.isArray(kids)) throw new ContentValidationError("Invalid content");
  const ctx = { count: 0 };
  const content = kids.map((k) => cleanNode(k, "block", ctx, 1));
  return { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
}

export const emptyDoc = (): RichNode => ({ type: "doc", content: [{ type: "paragraph" }] });

export interface ContentFacts {
  text: string;
  words: number;
  headings: { level: number; text: string }[];
  images: { src: string; alt: string }[];
  links: { href: string; text: string }[];
  paragraphs: string[];
}

function inlineText(n: RichNode): string {
  if (n.type === "text") return n.text ?? "";
  if (n.type === "hardBreak") return " ";
  return (n.content ?? []).map(inlineText).join("");
}

export function contentFacts(doc: RichNode | null | undefined): ContentFacts {
  const f: ContentFacts = { text: "", words: 0, headings: [], images: [], links: [], paragraphs: [] };
  const parts: string[] = [];
  const walk = (n: RichNode) => {
    if (n.type === "heading") f.headings.push({ level: Number(n.attrs?.level ?? 2), text: inlineText(n).trim() });
    if (n.type === "paragraph") {
      const t = inlineText(n).trim();
      if (t) f.paragraphs.push(t);
    }
    if (n.type === "cta" && n.attrs?.href) { f.links.push({ href: String(n.attrs.href), text: String(n.attrs.label ?? "") }); parts.push(` ${n.attrs.label ?? ""} `); }
    if (n.type === "image") f.images.push({ src: String(n.attrs?.src ?? ""), alt: String(n.attrs?.alt ?? "") });
    if (n.type === "text") {
      parts.push(n.text ?? "");
      const link = n.marks?.find((m) => m.type === "link");
      if (link?.attrs?.href) f.links.push({ href: link.attrs.href, text: n.text ?? "" });
    }
    if (n.type === "paragraph" || n.type === "heading" || n.type === "listItem" || n.type === "tableCell" || n.type === "tableHeader") parts.push(" ");
    n.content?.forEach(walk);
  };
  if (doc) walk(doc);
  f.text = parts.join("").replace(/\s+/g, " ").trim();
  f.words = f.text ? f.text.split(" ").length : 0;
  return f;
}

/** Fills in the stored dimensions of uploaded images that lack them (articles written before they were kept). */
export function withImageSizes(doc: RichNode, sizes: Map<string, { width: number; height: number }>): RichNode {
  const walk = (n: RichNode): RichNode => {
    if (n.type === "image" && !n.attrs?.width) {
      const s = sizes.get(String(n.attrs?.src ?? ""));
      return s ? { ...n, attrs: { ...n.attrs, width: s.width, height: s.height } } : n;
    }
    return n.content ? { ...n, content: n.content.map(walk) } : n;
  };
  return walk(doc);
}

/** Minutes at about 200 words a minute (at least 1). */
export const readingMinutes = (words: number) => Math.max(1, Math.round(words / 200));

/** A stable, readable id for a heading anchor. */
export function headingId(text: string, used: Map<string, number>): string {
  const base = text.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "section";
  const n = used.get(base) ?? 0;
  used.set(base, n + 1);
  return n ? `${base}-${n + 1}` : base;
}
