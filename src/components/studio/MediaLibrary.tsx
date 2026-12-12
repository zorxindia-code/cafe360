"use client";
import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import { deleteMediaAction, mediaUsageAction, updateMediaAction, uploadAction } from "@/app/studio/actions";
import type { MediaItem } from "@/lib/journal/store";
import { formatBytes, formatDateTime } from "./format";

/** Upload, find, describe and clean up images. An image in use cannot be deleted. */
export default function MediaLibrary({ initial, canDelete }: { initial: MediaItem[]; canDelete: boolean }) {
  const [items, setItems] = useState(initial);
  const [usage, setUsage] = useState<Record<string, string[]> | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"" | "noalt" | "unused">("");
  const [sel, setSel] = useState<MediaItem | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => { mediaUsageAction().then((r) => r.ok && setUsage(r.data)); }, []);

  const shown = items.filter((m) => {
    if (filter === "noalt" && m.alt) return false;
    if (filter === "unused" && (!usage || usage[m.src]?.length)) return false;
    const s = q.trim().toLowerCase();
    return !s || m.alt.toLowerCase().includes(s) || m.title.toLowerCase().includes(s) || m.id.includes(s);
  });

  return (
    <>
      <Uploader onDone={(added, errors) => {
        setItems((prev) => [...added.filter((a) => !prev.some((p) => p.id === a.id)), ...prev]);
        setMsg(errors.length ? { ok: false, text: errors.join(" ") } : { ok: true, text: `${added.length} image${added.length === 1 ? "" : "s"} uploaded. Add alt text to each.` });
        if (added[0]) setSel(added[0]);
      }} />
      {msg && <p className={msg.ok ? "sd-ok" : "sd-error"} role={msg.ok ? "status" : "alert"}>{msg.text}</p>}
      <div className="sd-filters">
        <label className="sd-field"><span>Search</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Alt text or title" /></label>
        <label className="sd-field"><span>Show</span>
          <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}><option value="">All images</option><option value="noalt">Without alt text</option><option value="unused">Not used anywhere</option></select>
        </label>
      </div>
      <p className="sd-muted" aria-live="polite">{shown.length} of {items.length} images</p>
      <div className="sd-lib">
        <ul className="sd-media sd-media-lib">
          {shown.map((m) => (
            <li key={m.id}>
              <button type="button" aria-pressed={sel?.id === m.id} onClick={() => setSel(m)} title={m.alt || "No alt text"}>
                <Image src={m.src} alt="" width={m.width} height={m.height} sizes="200px" />
                <span className="sd-media-meta">{m.width}×{m.height} · {formatBytes(m.bytes)}{!m.alt && <b> · no alt</b>}{usage?.[m.src]?.length ? ` · used ${usage[m.src].length}×` : ""}</span>
              </button>
            </li>
          ))}
        </ul>
        {sel && (
          <Details key={sel.id} m={sel} used={usage?.[sel.src] ?? null} canDelete={canDelete}
            onSaved={(m) => { setItems((prev) => prev.map((x) => (x.id === m.id ? m : x))); setSel(m); setMsg({ ok: true, text: "Image details saved." }); }}
            onDeleted={(id) => { setItems((prev) => prev.filter((x) => x.id !== id)); setSel(null); setMsg({ ok: true, text: "Image deleted." }); }}
            onClose={() => setSel(null)} />
        )}
      </div>
    </>
  );
}

function Details({ m, used, canDelete, onSaved, onDeleted, onClose }: { m: MediaItem; used: string[] | null; canDelete: boolean; onSaved: (m: MediaItem) => void; onDeleted: (id: string) => void; onClose: () => void }) {
  const [alt, setAlt] = useState(m.alt);
  const [title, setTitle] = useState(m.title);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const save = () => start(async () => { const r = await updateMediaAction(m.id, { alt, title }); if (r.ok) onSaved(r.data); else setError(r.message); });
  const del = () => { if (window.confirm("Delete this image for good?")) start(async () => { const r = await deleteMediaAction(m.id); if (r.ok) onDeleted(m.id); else setError(r.message); }); };
  return (
    <section className="sd-panel sd-lib-detail" aria-label="Image details">
      <div className="sd-row"><h2>Image details</h2><button type="button" className="sd-link" onClick={onClose}>Close</button></div>
      <Image src={m.src} alt={m.alt} width={m.width} height={m.height} sizes="360px" className="sd-cover" />
      <p className="sd-muted">{m.kind.toUpperCase()} · {m.width} × {m.height} px · {formatBytes(m.bytes)} · uploaded {formatDateTime(m.uploadedAt)} by {m.uploadedBy}</p>
      <label className="sd-field"><span>Alt text <em>suggested whenever this image is used</em></span><input value={alt} maxLength={250} onChange={(e) => setAlt(e.target.value)} /></label>
      <label className="sd-field"><span>Title <em>for finding it here</em></span><input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} /></label>
      <label className="sd-field"><span>Address</span><input readOnly value={m.src} onFocus={(e) => e.target.select()} /></label>
      {error && <p className="sd-error" role="alert">{error}</p>}
      <div className="sd-inline"><button className="sd-btn" type="button" disabled={pending} onClick={save}>Save details</button></div>
      <h3 className="sd-h3">Used in</h3>
      {used === null ? <p className="sd-muted">Checking…</p> : used.length ? <ul className="sd-list">{used.map((u) => <li key={u}>{u}</li>)}</ul> : <p className="sd-muted">Not used anywhere.</p>}
      {canDelete && <button className="sd-link sd-link-danger" type="button" disabled={pending || used === null || used.length > 0} onClick={del} title={used?.length ? "Remove it where it is used first" : undefined}>Delete image</button>}
    </section>
  );
}

/** Drop or choose one or more images. Each is checked on the server (type, size, dimensions). */
export function Uploader({ onDone, compact }: { onDone: (added: MediaItem[], errors: string[]) => void; compact?: boolean }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  async function upload(files: File[]) {
    const added: MediaItem[] = [];
    const errors: string[] = [];
    for (const [i, file] of files.slice(0, 20).entries()) {
      setBusy(`Uploading ${i + 1} of ${Math.min(files.length, 20)}…`);
      const form = new FormData();
      form.append("file", file);
      const r = await uploadAction(form);
      if (r.ok) added.push(r.data); else errors.push(`${file.name}: ${r.message}`);
    }
    setBusy(null);
    onDone(added, errors);
  }
  return (
    <label className={`sd-drop${over ? " over" : ""}${compact ? " compact" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); const files = [...e.dataTransfer.files].filter((f) => f.type.startsWith("image/")); if (files.length) upload(files); }}>
      <span className="sd-btn">{busy ?? "Upload images"}</span>
      <span className="sd-muted">or drop them here · JPEG, PNG, WebP or GIF · at least 600 px wide · up to 4 MB each</span>
      <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" disabled={!!busy} onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; if (files.length) upload(files); }} />
    </label>
  );
}
