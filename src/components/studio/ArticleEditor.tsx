"use client";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  archiveAction, deleteAction, duplicateAction, publishAction, restoreArchivedAction, restoreRevisionAction, revisionsAction, saveAction, unpublishAction, type Result,
} from "@/app/studio/actions";
import { CATEGORY_SUGGESTIONS, STATUS_LABEL, articlePath, descriptionOf, seoTitleOf, slugify, type ArticleFields } from "@/lib/journal/article";
import { contentFacts, readingMinutes } from "@/lib/journal/content";
import { atLeast, type Role } from "@/lib/journal/roles";
import type { MediaItem, RevisionItem, StudioArticle } from "@/lib/journal/store";
import { DESCRIPTION_RANGE, TITLE_RANGE, analyzeArticle, summarize, type AnalyzeContext } from "@/lib/seo/analyze";
import MediaPicker from "./MediaPicker";
import { Count, SearchPreview, SocialPreview } from "./Previews";
import SeoChecks from "./SeoChecks";
import { formatDateTime } from "./format";

// The text editor is only needed here, so it loads only here
const RichEditor = dynamic(() => import("./RichEditor"), { ssr: false, loading: () => <div className="sd-rte" aria-busy="true">Loading editor…</div> });

const toDate = (iso: string) => (iso ? new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Dubai" }) : "");
const fromDate = (d: string) => (d ? new Date(`${d}T09:00:00+04:00`).toISOString() : "");
const AUTOSAVE_MS = 5000;

type Ctx = Omit<AnalyzeContext, "knownPaths"> & { knownPaths: string[]; planned?: string[] };
type Tab = "article" | "seo" | "history";

/** A comma-separated list (tags, keywords) that keeps what is typed while it is typed. */
function ListInput({ value, onChange, max, placeholder, id }: { value: string[]; onChange: (v: string[]) => void; max: number; placeholder?: string; id?: string }) {
  const [raw, setRaw] = useState(value.join(", "));
  const [focused, setFocused] = useState(false);
  const parsed = (s: string) => [...new Set(s.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean))];
  // Follow changes made elsewhere (a save, a restored version), but never while typing
  if (!focused && parsed(raw).join("|") !== value.join("|")) setRaw(value.join(", "));
  return <input id={id} value={raw} placeholder={placeholder} maxLength={max} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onChange={(e) => { setRaw(e.target.value); onChange(parsed(e.target.value)); }} />;
}

/** Writing, checking, saving, previewing and publishing one article. */
export default function ArticleEditor({ initial, role, siteOrigin, ctx }: { initial: StudioArticle; role: Role; siteOrigin: string; ctx: Ctx }) {
  const router = useRouter();
  const [a, setA] = useState<StudioArticle>(initial);
  const [f, setF] = useState<ArticleFields>(initial.draft);
  const [slugTouched, setSlugTouched] = useState(!!initial.draft.slug);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string; field?: string } | null>(null);
  const [auto, setAuto] = useState<string>("");
  const [pending, start] = useTransition();
  const [picker, setPicker] = useState<null | "coverImage" | "ogImage">(null);
  const [tab, setTab] = useState<Tab>("article");
  const [revisions, setRevisions] = useState<RevisionItem[] | null>(null);
  const version = useRef(0);
  const saving = useRef(false);

  const canPublish = atLeast(role, "seo");
  const canDelete = atLeast(role, "admin");
  const archived = a.status === "archived";
  const host = siteOrigin.replace(/^https?:\/\//, "");

  const set = <K extends keyof ArticleFields>(k: K, v: ArticleFields[K]) => {
    if (archived) return;
    version.current++;
    setF((prev) => {
      const next = { ...prev, [k]: v };
      if (k === "title" && !slugTouched) next.slug = slugify(String(v));
      return next;
    });
    setDirty(true);
  };

  // Unsaved changes: warn before leaving the page or following a link inside the studio
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    const click = (e: MouseEvent) => {
      const link = (e.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || e.metaKey || e.ctrlKey) return;
      if (!window.confirm("You have unsaved changes. Leave without saving?")) { e.preventDefault(); e.stopPropagation(); }
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", click, true);
    return () => { window.removeEventListener("beforeunload", warn); document.removeEventListener("click", click, true); };
  }, [dirty]);

  const facts = useMemo(() => contentFacts(f.content), [f.content]);
  const checks = useMemo(() => analyzeArticle(f, { ...ctx, knownPaths: new Set(ctx.knownPaths) }, facts), [f, ctx, facts]);
  const score = summarize(checks);
  // A plain JSON copy: the editor builds node attributes without a prototype, which server actions cannot receive
  const fields = useCallback(() => JSON.parse(JSON.stringify(f)) as Record<string, unknown>, [f]);

  const after = (r: Result<StudioArticle>, ok: string) => {
    if (!r.ok) return setMsg({ ok: false, text: r.message, field: r.field });
    setA(r.data); setF(r.data.draft); setSlugTouched(true); setDirty(false); setAuto(""); setMsg({ ok: true, text: ok }); setRevisions(null);
  };
  const save = (then?: () => void) => start(async () => { const r = await saveAction(a.id, fields()); after(r, "Draft saved."); if (r.ok) then?.(); });

  // Autosave: a few seconds after the last change. It never publishes and never replaces what is being typed.
  useEffect(() => {
    if (!dirty || archived || pending) return;
    const at = version.current;
    const t = setTimeout(async () => {
      if (saving.current) return;
      saving.current = true;
      setAuto("Saving…");
      const r = await saveAction(a.id, fields(), { autosave: true });
      saving.current = false;
      if (!r.ok) return setAuto(`Autosave waiting: ${r.message}`);
      setA(r.data);
      if (version.current === at) { setDirty(false); setSlugTouched(true); }
      setAuto(`Autosaved ${new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`);
    }, AUTOSAVE_MS);
    return () => clearTimeout(t);
  }, [f, dirty, archived, pending, a.id, fields]);

  const publish = () => {
    const issues = checks.filter((c) => c.level === "issue").length;
    const q = a.status === "published" ? "Update the published article with these changes?" : "Publish this article on the Journal?";
    if (!window.confirm(issues ? `${q}\n\nThe SEO check still lists ${issues} issue${issues > 1 ? "s" : ""}.` : q)) return;
    start(async () => after(await publishAction(a.id, fields()), "Published. The Journal and the sitemap are updated."));
  };
  const unpublish = () => { if (window.confirm("Take this article off the Journal? It stays here and can be published again.")) start(async () => after(await unpublishAction(a.id), "Unpublished. It is no longer on the Journal.")); };
  const archive = () => { if (window.confirm(a.status === "published" ? "Archive this article? It is taken off the Journal and moved out of the list." : "Archive this article?")) start(async () => after(await archiveAction(a.id), "Archived.")); };
  const restore = () => start(async () => after(await restoreArchivedAction(a.id), "Restored. It is a draft again; publish it when ready."));
  const remove = () => { if (window.confirm("Delete this article and its history for good? This cannot be undone.")) start(async () => { const r = await deleteAction(a.id); if (r && !r.ok) setMsg({ ok: false, text: r.message }); }); };
  const duplicate = () => start(async () => { const r = await duplicateAction(a.id); if (!r.ok) return setMsg({ ok: false, text: r.message }); router.push(`/studio/articles/${r.data}`); });
  const preview = () => (archived ? window.open(`/studio/articles/${a.id}/preview`, "_blank", "noopener") : save(() => window.open(`/studio/articles/${a.id}/preview`, "_blank", "noopener")));
  const loadRevisions = () => start(async () => { const r = await revisionsAction(a.id); if (r.ok) setRevisions(r.data); else setMsg({ ok: false, text: r.message }); });
  const restoreRevision = (rev: RevisionItem) => {
    if (dirty && !window.confirm("Your unsaved changes will be replaced. Continue?")) return;
    if (!window.confirm(`Make the version from ${formatDateTime(rev.at)} the draft? The current draft is kept in the history.`)) return;
    start(async () => after(await restoreRevisionAction(a.id, rev.id), "Version restored as the draft. Publish to put it live."));
  };
  useEffect(() => { if (tab === "history" && revisions === null) loadRevisions(); }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps

  const err = (k: string) => (msg && !msg.ok && msg.field === k ? <p className="sd-error" role="alert">{msg.text}</p> : null);
  const pick = (m: MediaItem) => {
    if (!picker) return;
    set(picker, m.src);
    if (picker === "coverImage" && !f.coverAlt && m.alt) set("coverAlt", m.alt);
  };
  const seoTitle = seoTitleOf(f);
  const seoDesc = descriptionOf(f);
  const shareImage = f.ogImage || f.coverImage;

  return (
    <main className="sd-main sd-editor">
      <div className="sd-actions">
        <Link href="/studio/articles" className="sd-link">← Journal</Link>
        <span className={`sd-status sd-${a.status}`}>{STATUS_LABEL[a.status]}</span>
        {a.status === "published" && a.changed && <span className="sd-muted">Edits not yet live</span>}
        <span className="sd-muted" aria-live="polite">{dirty ? (auto || "Not saved") : auto}</span>
        <span className="sd-grow" />
        {!archived && <button className="sd-btn sd-btn-line" type="button" disabled={pending} onClick={() => save()}>Save draft</button>}
        <button className="sd-btn sd-btn-line" type="button" disabled={pending} onClick={preview}>Preview</button>
        {canPublish && !archived && <button className="sd-btn" type="button" disabled={pending} onClick={publish}>{a.status === "published" ? "Update live article" : "Publish"}</button>}
      </div>
      {archived && <div className="sd-note">This article is archived and cannot be edited. {canPublish ? <button type="button" className="sd-link" onClick={restore} disabled={pending}>Restore it</button> : "An SEO Specialist can restore it."}</div>}
      {msg && (msg.ok || !msg.field) && <p className={msg.ok ? "sd-ok" : "sd-error"} role={msg.ok ? "status" : "alert"}>{msg.text}</p>}
      {msg && !msg.ok && msg.field && <p className="sd-error" role="alert">Not saved: {msg.text}</p>}

      <div className="sd-cols">
        <fieldset className="sd-col-main" disabled={archived}>
          <label className="sd-field sd-title"><span>Title</span><input value={f.title} maxLength={140} onChange={(e) => set("title", e.target.value)} placeholder="Article title" /></label>
          {err("title")}
          <label className="sd-field"><span>Excerpt <em>shown on the Journal and under the title, not the article itself</em></span>
            <textarea rows={3} value={f.excerpt} maxLength={320} onChange={(e) => set("excerpt", e.target.value)} />
            <small className="sd-count">{f.excerpt.length} / 320</small>
          </label>
          {err("excerpt")}
          <div className="sd-field"><span>Article <em>{facts.words} words · {readingMinutes(facts.words)} min read</em></span>
            {archived ? <div className="sd-rte sd-rte-content jr-body">{facts.text.slice(0, 600)}…</div> : <RichEditor value={f.content} onChange={(doc) => set("content", doc)} />}
          </div>
          {err("content")}
        </fieldset>

        <aside className="sd-col-side">
          <div className="sd-tabs" role="tablist" aria-label="Article panels">
            <button type="button" role="tab" aria-selected={tab === "article"} onClick={() => setTab("article")}>Details</button>
            <button type="button" role="tab" aria-selected={tab === "seo"} onClick={() => setTab("seo")}>SEO <span className={score.issue ? "sd-badge sd-badge-issue" : score.warn ? "sd-badge sd-badge-warn" : "sd-badge"}>{score.issue || score.warn || "✓"}</span></button>
            <button type="button" role="tab" aria-selected={tab === "history"} onClick={() => setTab("history")}>History</button>
          </div>

          {tab === "article" && (
            <fieldset disabled={archived} className="sd-plain">
              <section className="sd-panel">
                <h2>Address</h2>
                <label className="sd-field"><span>{host}/blog/</span>
                  <input value={f.slug} maxLength={80} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value.toLowerCase()); }} />
                </label>
                {err("slug")}
                {a.liveSlug && a.status === "published" && <p className="sd-muted">Live at <a href={articlePath(a.liveSlug)} target="_blank" rel="noopener">{articlePath(a.liveSlug)}</a>{f.slug !== a.liveSlug && " · publishing moves it and redirects the old address"}</p>}
              </section>

              <section className="sd-panel">
                <h2>Cover image</h2>
                {/* eslint-disable-next-line @next/next/no-img-element -- studio preview */}
                {f.coverImage ? <img className="sd-cover" src={f.coverImage} alt="" /> : <div className="sd-cover sd-cover-empty">No cover yet</div>}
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
                <label className="sd-check"><input type="checkbox" checked={f.featured} onChange={(e) => set("featured", e.target.checked)} /> Featured: lead the Journal with this article</label>
                <label className="sd-field"><span>Category</span><input list="sd-cats" value={f.category} maxLength={40} onChange={(e) => set("category", e.target.value)} /></label>
                <datalist id="sd-cats">{CATEGORY_SUGGESTIONS.map((c) => <option key={c} value={c} />)}</datalist>
                <div className="sd-field"><label htmlFor="sd-tags"><span>Tags <em>comma-separated, up to 10</em></span></label><ListInput id="sd-tags" value={f.tags} max={330} onChange={(v) => set("tags", v)} placeholder="coffee, brunch" /></div>
                {err("tags")}
                <label className="sd-field"><span>Author <em>optional, CAFE360 if empty</em></span><input value={f.author} maxLength={80} onChange={(e) => set("author", e.target.value)} /></label>
                <label className="sd-field"><span>Publication date <em>set when first published if empty</em></span><input type="date" value={toDate(f.publishedAt)} max={toDate(new Date().toISOString())} onChange={(e) => set("publishedAt", fromDate(e.target.value))} /></label>
                {err("publishedAt")}
                <p className="sd-muted">{readingMinutes(facts.words)} min read · created {formatDateTime(a.createdAt)}</p>
              </section>

              {(canPublish || canDelete) && (
                <section className="sd-panel sd-danger">
                  <h2>Visibility</h2>
                  {a.status === "published" && canPublish && <button className="sd-btn sd-btn-line" type="button" disabled={pending} onClick={unpublish}>Unpublish</button>}
                  {canPublish && !archived && <button className="sd-link" type="button" disabled={pending} onClick={archive}>Archive</button>}
                  <button className="sd-link" type="button" disabled={pending} onClick={duplicate}>Duplicate as a new draft</button>
                  {canDelete && a.status !== "published" && <button className="sd-link sd-link-danger" type="button" disabled={pending} onClick={remove}>Delete article</button>}
                </section>
              )}
              {!canPublish && (
                <section className="sd-panel">
                  <p className="sd-muted">You can write, save and preview drafts. An SEO Specialist or Administrator publishes them.</p>
                  <button className="sd-link" type="button" disabled={pending} onClick={duplicate}>Duplicate as a new draft</button>
                </section>
              )}
            </fieldset>
          )}

          {tab === "seo" && (
            <fieldset disabled={archived} className="sd-plain">
              <section className="sd-panel">
                <h2>Analysis <span className="sd-muted">{score.pass} passed · {score.warn} warnings · {score.issue} issues</span></h2>
                <SeoChecks checks={checks} />
              </section>

              <section className="sd-panel">
                <h2>Keywords</h2>
                <label className="sd-field"><span>Focus keyword <em>what someone would search</em></span><input list="sd-planned-kw" value={f.focusKeyword} maxLength={60} placeholder="e.g. specialty coffee dubai" onChange={(e) => set("focusKeyword", e.target.value)} /></label>
                <datalist id="sd-planned-kw">{(ctx.planned ?? []).map((k) => <option key={k} value={k} />)}</datalist>
                <div className="sd-field"><label htmlFor="sd-kw2"><span>Secondary keywords <em>comma-separated, up to 8</em></span></label><ListInput id="sd-kw2" value={f.secondaryKeywords} max={500} onChange={(v) => set("secondaryKeywords", v)} /></div>
                {err("secondaryKeywords")}
              </section>

              <section className="sd-panel">
                <h2>Search appearance</h2>
                <SearchPreview url={`${siteOrigin}/blog/${f.slug || "…"}`} title={`${seoTitle || "Article title"} | CAFE360`} description={seoDesc} />
                <label className="sd-field"><span>SEO title <em>optional, the title if empty</em></span><input value={f.seoTitle} maxLength={70} onChange={(e) => set("seoTitle", e.target.value)} /><Count n={seoTitle.length} min={TITLE_RANGE[0]} max={TITLE_RANGE[1]} /></label>
                {err("seoTitle")}
                <label className="sd-field"><span>Meta description <em>optional, the excerpt if empty</em></span><textarea rows={3} value={f.metaDescription} maxLength={170} onChange={(e) => set("metaDescription", e.target.value)} /><Count n={seoDesc.length} min={DESCRIPTION_RANGE[0]} max={DESCRIPTION_RANGE[1]} /></label>
                {err("metaDescription")}
                <label className="sd-field"><span>Canonical URL <em>optional, only if this article first appeared elsewhere on the site</em></span><input value={f.canonical} maxLength={500} placeholder={`${siteOrigin}/blog/${f.slug || "…"}`} onChange={(e) => set("canonical", e.target.value)} /></label>
                {err("canonical")}
                <label className="sd-check"><input type="checkbox" checked={f.noindex} onChange={(e) => set("noindex", e.target.checked)} /> Noindex: keep this article out of search results and the sitemap</label>
              </section>

              <section className="sd-panel">
                <h2>Social sharing</h2>
                <SocialPreview host={host} title={f.ogTitle || seoTitle} description={f.ogDescription || seoDesc} image={shareImage} />
                <label className="sd-field"><span>Social title <em>optional, the SEO title if empty</em></span><input value={f.ogTitle} maxLength={90} onChange={(e) => set("ogTitle", e.target.value)} /><Count n={(f.ogTitle || seoTitle).length} min={20} max={70} /></label>
                {err("ogTitle")}
                <label className="sd-field"><span>Social description <em>optional</em></span><textarea rows={2} value={f.ogDescription} maxLength={200} onChange={(e) => set("ogDescription", e.target.value)} /></label>
                {err("ogDescription")}
                <div className="sd-field"><span>Social image <em>optional, the cover if empty · 1200 × 630 works best</em></span>
                  <div className="sd-inline">
                    {/* eslint-disable-next-line @next/next/no-img-element -- studio preview */}
                    {f.ogImage && <img className="sd-thumb" src={f.ogImage} alt="" />}
                    <button className="sd-btn sd-btn-line" type="button" onClick={() => setPicker("ogImage")}>{f.ogImage ? "Change" : "Choose"}</button>
                    {f.ogImage && <button className="sd-link" type="button" onClick={() => set("ogImage", "")}>Use the cover</button>}
                  </div>
                </div>
                {err("ogImage")}
              </section>
            </fieldset>
          )}

          {tab === "history" && (
            <section className="sd-panel">
              <h2>Version history</h2>
              <p className="sd-muted">Saved versions of the draft (the newest 40). Restoring makes a version the draft; the live article changes only when it is published.</p>
              {revisions === null ? <p className="sd-muted">Loading…</p> : revisions.length === 0 ? <p className="sd-muted">No saved versions yet.</p> : (
                <ol className="sd-revs">
                  {revisions.map((r, i) => (
                    <li key={r.id}>
                      <div><strong>{formatDateTime(r.at)}</strong> · {r.reason === "publish" ? "Published" : r.reason === "autosave" ? "Autosave" : r.reason === "before-restore" ? "Before a restore" : r.reason === "duplicate" ? "Duplicated" : "Saved"}</div>
                      <div className="sd-muted">{r.by} · {r.title || "Untitled"} · {r.words} words</div>
                      {i > 0 && !archived && <button type="button" className="sd-link" disabled={pending} onClick={() => restoreRevision(r)}>Restore this version</button>}
                      {i === 0 && <span className="sd-muted">Current draft</span>}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          )}
        </aside>
      </div>
      <MediaPicker open={picker !== null} onClose={() => setPicker(null)} onPick={pick} title={picker === "ogImage" ? "Social image" : "Cover image"} />
    </main>
  );
}
