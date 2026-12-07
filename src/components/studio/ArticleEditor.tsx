"use client";
import { useEffect, useMemo, useState, useTransition } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { deleteAction, publishAction, saveAction, unpublishAction, type Result } from "@/app/studio/actions";
import { CATEGORY_SUGGESTIONS, STATUS_LABEL, articlePath, slugify, type ArticleFields } from "@/lib/journal/article";
import { contentFacts, readingMinutes } from "@/lib/journal/content";
import type { MediaItem, StudioArticle } from "@/lib/journal/store";
import MediaPicker from "./MediaPicker";

// The text editor is only needed here, so it loads only here
const RichEditor = dynamic(() => import("./RichEditor"), { ssr: false, loading: () => <div className="sd-rte" aria-busy="true">Loading editor…</div> });

const toDate = (iso: string) => (iso ? new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Dubai" }) : "");
const fromDate = (d: string) => (d ? new Date(`${d}T09:00:00+04:00`).toISOString() : "");

/** Writing, saving, previewing and publishing one article. */
export default function ArticleEditor({ initial, canPublish, siteOrigin }: { initial: StudioArticle; canPublish: boolean; siteOrigin: string }) {
  const [a, setA] = useState<StudioArticle>(initial);
  const [f, setF] = useState<ArticleFields>(initial.draft);
  const [slugTouched, setSlugTouched] = useState(!!initial.draft.slug);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string; field?: string } | null>(null);
  const [pending, start] = useTransition();
  const [picker, setPicker] = useState<null | "coverImage" | "ogImage">(null);

  const set = <K extends keyof ArticleFields>(k: K, v: ArticleFields[K]) => {
    setF((prev) => {
      const next = { ...prev, [k]: v };
      if (k === "title" && !slugTouched) next.slug = slugify(String(v));
      return next;
    });
    setDirty(true);
  };

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const facts = useMemo(() => contentFacts(f.content), [f.content]);
  // A plain JSON copy: the editor builds node attributes without a prototype, which server actions cannot receive
  const fields = () => JSON.parse(JSON.stringify(f)) as Record<string, unknown>;
  const after = (r: Result<StudioArticle>, ok: string) => {
    if (!r.ok) return setMsg({ ok: false, text: r.message, field: r.field });
    setA(r.data); setF(r.data.draft); setSlugTouched(true); setDirty(false); setMsg({ ok: true, text: ok });
  };
  const save = (then?: () => void) => start(async () => { const r = await saveAction(a.id, fields()); after(r, "Draft saved."); if (r.ok) then?.(); });
  const publish = () => {
    if (!window.confirm(a.status === "published" ? "Update the published article with these changes?" : "Publish this article on the Journal?")) return;
    start(async () => after(await publishAction(a.id, fields()), "Published. The Journal and the sitemap are updated."));
  };
  const unpublish = () => { if (window.confirm("Take this article off the Journal? It stays here as a draft.")) start(async () => after(await unpublishAction(a.id), "Unpublished. It is no longer on the Journal.")); };
  const remove = () => { if (window.confirm("Delete this article for good? This cannot be undone.")) start(async () => { const r = await deleteAction(a.id); if (r && !r.ok) setMsg({ ok: false, text: r.message }); }); };
  const preview = () => save(() => window.open(`/studio/articles/${a.id}/preview`, "_blank", "noopener"));

  const err = (k: string) => (msg && !msg.ok && msg.field === k ? <p className="sd-error" role="alert">{msg.text}</p> : null);
  const pick = (m: MediaItem) => { if (picker) set(picker, m.src); };
  const seoTitle = f.seoTitle || f.title;
  const seoDesc = f.metaDescription || f.excerpt;

  return (
    <main className="sd-main sd-editor">
      <div className="sd-actions">
        <Link href="/studio" className="sd-link">← All articles</Link>
        <span className={`sd-status sd-${a.status}`}>{STATUS_LABEL[a.status]}</span>
        {a.status !== "draft" && a.changed && <span className="sd-muted">Unpublished changes</span>}
        {dirty && <span className="sd-muted">Not saved</span>}
        <span className="sd-grow" />
        <button className="sd-btn sd-btn-line" type="button" disabled={pending} onClick={() => save()}>Save draft</button>
        <button className="sd-btn sd-btn-line" type="button" disabled={pending} onClick={preview}>Preview</button>
        {canPublish && <button className="sd-btn" type="button" disabled={pending} onClick={publish}>{a.status === "published" ? "Update live article" : "Publish"}</button>}
      </div>
      {msg && (msg.ok || !msg.field) && <p className={msg.ok ? "sd-ok" : "sd-error"} role={msg.ok ? "status" : "alert"}>{msg.text}</p>}
      {msg && !msg.ok && msg.field && <p className="sd-error" role="alert">Not saved: {msg.text}</p>}

      <div className="sd-cols">
        <div className="sd-col-main">
          <label className="sd-field sd-title"><span>Title</span><input value={f.title} maxLength={140} onChange={(e) => set("title", e.target.value)} placeholder="Article title" /></label>
          {err("title")}
          <label className="sd-field"><span>Excerpt <em>shown on the Journal and under the title, not the article itself</em></span>
            <textarea rows={3} value={f.excerpt} maxLength={320} onChange={(e) => set("excerpt", e.target.value)} />
            <small className="sd-count">{f.excerpt.length} / 320</small>
          </label>
          {err("excerpt")}
          <div className="sd-field"><span>Article <em>{facts.words} words · {readingMinutes(facts.words)} min read</em></span>
            <RichEditor value={f.content} onChange={(doc) => set("content", doc)} />
          </div>
          {err("content")}
        </div>

        <aside className="sd-col-side">
          <section className="sd-panel">
            <h2>Address</h2>
            <label className="sd-field"><span>{siteOrigin.replace(/^https?:\/\//, "")}/blog/</span>
              <input value={f.slug} maxLength={80} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value.toLowerCase()); }} />
            </label>
            {err("slug")}
            {a.liveSlug && a.status === "published" && <p className="sd-muted">Live at <a href={articlePath(a.liveSlug)} target="_blank" rel="noopener">{articlePath(a.liveSlug)}</a></p>}
          </section>

          <section className="sd-panel">
            <h2>Cover image</h2>
            {f.coverImage ? (
              // eslint-disable-next-line @next/next/no-img-element -- studio preview
              <img className="sd-cover" src={f.coverImage} alt="" />
            ) : <div className="sd-cover sd-cover-empty">No cover yet</div>}
            <div className="sd-inline">
              <button className="sd-btn sd-btn-line" type="button" onClick={() => setPicker("coverImage")}>{f.coverImage ? "Change" : "Upload or choose"}</button>
              {f.coverImage && <button className="sd-link" type="button" onClick={() => set("coverImage", "")}>Remove</button>}
            </div>
            {err("coverImage")}
            <label className="sd-field"><span>Alt text <em>describe the photo</em></span><input value={f.coverAlt} maxLength={250} onChange={(e) => set("coverAlt", e.target.value)} /></label>
            {err("coverAlt")}
          </section>

          <section className="sd-panel">
            <h2>Details</h2>
            <label className="sd-field"><span>Category</span><input list="sd-cats" value={f.category} maxLength={40} onChange={(e) => set("category", e.target.value)} /></label>
            <datalist id="sd-cats">{CATEGORY_SUGGESTIONS.map((c) => <option key={c} value={c} />)}</datalist>
            <label className="sd-field"><span>Author <em>optional, CAFE360 if empty</em></span><input value={f.author} maxLength={80} onChange={(e) => set("author", e.target.value)} /></label>
            <label className="sd-field"><span>Publication date <em>set when first published if empty</em></span><input type="date" value={toDate(f.publishedAt)} onChange={(e) => set("publishedAt", fromDate(e.target.value))} /></label>
            {err("publishedAt")}
          </section>

          <section className="sd-panel">
            <h2>Search & sharing</h2>
            <div className="sd-serp" aria-label="Search result preview">
              <span className="sd-serp-url">{siteOrigin.replace(/^https?:\/\//, "")} › blog › {f.slug || "…"}</span>
              <span className="sd-serp-title">{(seoTitle || "Article title") + " | CAFE360"}</span>
              <span className="sd-serp-desc">{seoDesc || "The excerpt is used until a meta description is written."}</span>
            </div>
            <label className="sd-field"><span>SEO title <em>optional, the title if empty</em></span><input value={f.seoTitle} maxLength={70} onChange={(e) => set("seoTitle", e.target.value)} /><small className="sd-count">{seoTitle.length} / about 60</small></label>
            {err("seoTitle")}
            <label className="sd-field"><span>Meta description <em>optional, the excerpt if empty</em></span><textarea rows={3} value={f.metaDescription} maxLength={170} onChange={(e) => set("metaDescription", e.target.value)} /><small className="sd-count">{seoDesc.length} / about 155</small></label>
            {err("metaDescription")}
            <label className="sd-field"><span>Canonical URL <em>optional, only if this article first appeared elsewhere on the site</em></span><input value={f.canonical} maxLength={500} placeholder={`${siteOrigin}/blog/${f.slug || "…"}`} onChange={(e) => set("canonical", e.target.value)} /></label>
            {err("canonical")}
            <div className="sd-field"><span>Open Graph image <em>optional, the cover if empty</em></span>
              <div className="sd-inline">
                {f.ogImage && (
                  // eslint-disable-next-line @next/next/no-img-element -- studio preview
                  <img className="sd-thumb" src={f.ogImage} alt="" />
                )}
                <button className="sd-btn sd-btn-line" type="button" onClick={() => setPicker("ogImage")}>{f.ogImage ? "Change" : "Choose"}</button>
                {f.ogImage && <button className="sd-link" type="button" onClick={() => set("ogImage", "")}>Use the cover</button>}
              </div>
            </div>
            {err("ogImage")}
          </section>

          {canPublish && (
            <section className="sd-panel sd-danger">
              <h2>Visibility</h2>
              {a.status === "published" && <button className="sd-btn sd-btn-line" type="button" disabled={pending} onClick={unpublish}>Unpublish</button>}
              <button className="sd-link sd-link-danger" type="button" disabled={pending} onClick={remove}>Delete article</button>
            </section>
          )}
          {!canPublish && <p className="sd-muted">You can write and save drafts. A publisher puts them on the Journal.</p>}
        </aside>
      </div>
      <MediaPicker open={picker !== null} onClose={() => setPicker(null)} onPick={pick} title={picker === "ogImage" ? "Open Graph image" : "Cover image"} />
    </main>
  );
}
