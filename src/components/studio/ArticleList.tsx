"use client";
import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { duplicateAction } from "@/app/studio/actions";
import { STATUS_LABEL, articlePath, type ArticleStatus } from "@/lib/journal/article";
import { formatDateTime } from "./format";

export type ArticleRow = {
  id: string; title: string; slug: string; status: ArticleStatus; changed: boolean; liveSlug: string | null;
  category: string; tags: string[]; featured: boolean; author: string; publishedAt: string; savedAt: string; savedBy: string; cover: string;
};

/** Search and filter the Journal's articles. Archived articles show only when asked for. */
export default function ArticleList({ items, initialStatus }: { items: ArticleRow[]; initialStatus: string }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState(initialStatus);
  const [category, setCategory] = useState("");
  const [tag, setTag] = useState("");
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const categories = useMemo(() => [...new Set(items.map((i) => i.category).filter(Boolean))].sort(), [items]);
  const tags = useMemo(() => [...new Set(items.flatMap((i) => i.tags))].sort(), [items]);
  const shown = items.filter((i) => {
    if (status === "featured" ? !i.featured : status ? i.status !== status : i.status === "archived") return false;
    if (category && i.category !== category) return false;
    if (tag && !i.tags.includes(tag)) return false;
    const s = q.trim().toLowerCase();
    return !s || i.title.toLowerCase().includes(s) || i.slug.includes(s) || i.author.toLowerCase().includes(s);
  });

  const duplicate = (id: string) => start(async () => {
    const r = await duplicateAction(id);
    if (!r.ok) return setError(r.message);
    router.push(`/studio/articles/${r.data}`);
  });

  return (
    <>
      <div className="sd-filters" role="search">
        <label className="sd-field"><span>Search</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title, address or author" /></label>
        <label className="sd-field"><span>Status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All but archived</option>
            <option value="draft">Drafts</option><option value="published">Published</option><option value="unpublished">Unpublished</option>
            <option value="archived">Archived</option><option value="featured">Featured</option>
          </select>
        </label>
        <label className="sd-field"><span>Category</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All</option>{categories.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label className="sd-field"><span>Tag</span>
          <select value={tag} onChange={(e) => setTag(e.target.value)}><option value="">All</option>{tags.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
      </div>
      {error && <p className="sd-error" role="alert">{error}</p>}
      <p className="sd-muted" aria-live="polite">{shown.length} article{shown.length === 1 ? "" : "s"}</p>
      {shown.length === 0 ? <p className="sd-empty">{items.length ? "No articles match." : "No articles yet."}</p> : (
        <div className="sd-table-wrap">
          <table className="sd-table">
            <thead><tr><th>Article</th><th>Status</th><th className="sd-hide-s">Category</th><th className="sd-hide-s">Last saved</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {shown.map((a) => (
                <tr key={a.id}>
                  <td>
                    <div className="sd-art">
                      {/* eslint-disable-next-line @next/next/no-img-element -- studio thumbnail */}
                      {a.cover ? <img src={a.cover} alt="" className="sd-art-img" loading="lazy" /> : <span className="sd-art-img" />}
                      <div>
                        <Link href={`/studio/articles/${a.id}`}>{a.title || "Untitled article"}</Link>{a.featured && <span className="sd-tag">Featured</span>}
                        <div className="sd-muted">/blog/{a.slug || "…"}{a.tags.length ? ` · ${a.tags.join(", ")}` : ""}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className={`sd-status sd-${a.status}`}>{STATUS_LABEL[a.status]}</span>{a.status === "published" && a.changed && <div className="sd-muted">Unpublished edits</div>}</td>
                  <td className="sd-hide-s">{a.category || <span className="sd-muted">—</span>}</td>
                  <td className="sd-hide-s">{formatDateTime(a.savedAt)}<div className="sd-muted">{a.savedBy}</div></td>
                  <td className="sd-links">
                    <Link href={`/studio/articles/${a.id}`}>Edit</Link>
                    <Link href={`/studio/articles/${a.id}/preview`} target="_blank">Preview</Link>
                    <button type="button" className="sd-link" disabled={pending} onClick={() => duplicate(a.id)}>Duplicate</button>
                    {a.status === "published" && a.liveSlug && <a href={articlePath(a.liveSlug)} target="_blank" rel="noopener">View live</a>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
