"use client";
import { useEffect, useRef, useState } from "react";
import { mediaAction, uploadAction } from "@/app/studio/actions";
import type { MediaItem } from "@/lib/journal/store";

/** Upload an image or choose one uploaded before. Images are stored in the Journal's database. */
export default function MediaPicker({ open, onClose, onPick, title }: { open: boolean; onClose: () => void; onPick: (m: MediaItem) => void; title: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) {
      d.showModal();
      mediaAction().then((r) => (r.ok ? setItems(r.data) : setError(r.message)));
    } else if (!open && d.open) d.close();
  }, [open]);

  async function upload(file: File) {
    setBusy(true); setError(null);
    const form = new FormData();
    form.append("file", file);
    const r = await uploadAction(form);
    setBusy(false);
    if (!r.ok) return setError(r.message);
    onPick(r.data); onClose();
  }

  return (
    <dialog ref={ref} className="sd-dialog" onClose={onClose} aria-labelledby="sd-media-h">
      <div className="sd-row"><h2 id="sd-media-h">{title}</h2><button type="button" className="sd-link" onClick={onClose}>Close</button></div>
      <label className="sd-upload">
        <span className="sd-btn">{busy ? "Uploading…" : "Upload an image"}</span>
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ""; }} />
        <span className="sd-muted">JPEG, PNG, WebP or GIF · at least 600 px wide · up to 4 MB</span>
      </label>
      {error && <p className="sd-error" role="alert">{error}</p>}
      {items === null ? <p className="sd-muted">Loading images…</p> : items.length === 0 ? <p className="sd-muted">Nothing uploaded yet.</p> : (
        <ul className="sd-media">
          {items.map((m) => (
            <li key={m.id}>
              <button type="button" onClick={() => { onPick(m); onClose(); }} title={`${m.width} × ${m.height}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- studio thumbnail */}
                <img src={m.src} alt="" loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </dialog>
  );
}
