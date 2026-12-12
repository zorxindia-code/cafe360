// Renders a validated article body. Used by the public article page and the studio preview, so
// both show the same markup. Only the allow-listed nodes of lib/journal/content are rendered; text
// is React text (escaped) and links are checked again.

import type { ReactNode } from "react";
import Image from "next/image";
import { headingId, isAllowedImageSrc, safeHref, type RichMark, type RichNode } from "@/lib/journal/content";

function withMarks(text: string, marks: RichMark[] | undefined, key: string, siteHost: string): ReactNode {
  let out: ReactNode = text;
  for (const m of marks ?? []) {
    if (m.type === "bold") out = <strong key={key}>{out}</strong>;
    else if (m.type === "italic") out = <em key={key}>{out}</em>;
    else if (m.type === "underline") out = <u key={key}>{out}</u>;
    else if (m.type === "link") {
      const href = safeHref(m.attrs?.href);
      if (!href) continue;
      let external = false;
      try { external = /^https?:/.test(href) && new URL(href).hostname.replace(/^www\./, "") !== siteHost.replace(/^www\./, ""); } catch { external = false; }
      out = external ? <a key={key} href={href} target="_blank" rel="noopener noreferrer">{out}</a> : <a key={key} href={href}>{out}</a>;
    }
  }
  return out;
}

const inline = (nodes: RichNode[] | undefined, siteHost: string, prefix: string): ReactNode[] =>
  (nodes ?? []).map((n, i) => {
    const key = `${prefix}-${i}`;
    if (n.type === "hardBreak") return <br key={key} />;
    if (n.type === "text") return <span key={key}>{withMarks(n.text ?? "", n.marks, key, siteHost)}</span>;
    return null;
  });

function block(n: RichNode, key: string, ctx: { siteHost: string; ids: Map<string, number> }): ReactNode {
  const kids = () => (n.content ?? []).map((c, i) => block(c, `${key}-${i}`, ctx));
  switch (n.type) {
    case "paragraph":
      return <p key={key}>{inline(n.content, ctx.siteHost, key)}</p>;
    case "heading": {
      const level = Math.min(4, Math.max(2, Number(n.attrs?.level ?? 2)));
      const text = (n.content ?? []).map((c) => c.text ?? "").join("");
      const Tag = `h${level}` as "h2";
      return <Tag key={key} id={headingId(text, ctx.ids)}>{inline(n.content, ctx.siteHost, key)}</Tag>;
    }
    case "blockquote": return <blockquote key={key}>{kids()}</blockquote>;
    case "bulletList": return <ul key={key}>{kids()}</ul>;
    case "orderedList": return <ol key={key} start={typeof n.attrs?.start === "number" ? n.attrs.start : undefined}>{kids()}</ol>;
    case "listItem": return <li key={key}>{kids()}</li>;
    case "horizontalRule": return <hr key={key} />;
    case "table": return <div key={key} className="jr-table"><table><tbody>{kids()}</tbody></table></div>;
    case "tableRow": return <tr key={key}>{kids()}</tr>;
    case "tableHeader":
    case "tableCell": {
      const Cell = n.type === "tableHeader" ? "th" : "td";
      const colSpan = typeof n.attrs?.colspan === "number" ? n.attrs.colspan : undefined;
      const rowSpan = typeof n.attrs?.rowspan === "number" ? n.attrs.rowspan : undefined;
      return <Cell key={key} colSpan={colSpan} rowSpan={rowSpan} scope={Cell === "th" ? "col" : undefined}>{kids()}</Cell>;
    }
    case "cta": {
      const href = safeHref(n.attrs?.href);
      if (!href) return null;
      const label = String(n.attrs?.label ?? "");
      let external = false;
      try { external = /^https?:/.test(href) && new URL(href).hostname.replace(/^www\./, "") !== ctx.siteHost.replace(/^www\./, ""); } catch { external = false; }
      return <p key={key} className="jr-cta"><a className="btn" href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{label}</a></p>;
    }
    case "image": {
      const src = n.attrs?.src;
      if (!isAllowedImageSrc(src)) return null;
      const caption = n.attrs?.title ? String(n.attrs.title) : null;
      return (
        <figure key={key}>
          {/* Resized WebP versions in several widths (Next.js image optimisation); the original ratio is kept */}
          <Image src={src} alt={String(n.attrs?.alt ?? "")} width={Number(n.attrs?.width) || 1600} height={Number(n.attrs?.height) || 1000} sizes="(max-width: 760px) 95vw, 68ch" quality={75} loading="lazy" />
          {caption ? <figcaption>{caption}</figcaption> : null}
        </figure>
      );
    }
    default:
      return null;
  }
}

export default function ArticleBody({ doc, siteHost }: { doc: RichNode; siteHost: string }) {
  const ctx = { siteHost, ids: new Map<string, number>() };
  return <div className="jr-body">{(doc.content ?? []).map((n, i) => block(n, `b${i}`, ctx))}</div>;
}
