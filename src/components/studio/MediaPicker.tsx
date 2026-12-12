"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { mediaAction } from "@/app/studio/actions";
import type { MediaItem } from "@/lib/journal/store";
import { Uploader } from "./MediaLibrary";

/** Upload an image or choose one from the library. Images are stored in the Journal's database. */
export default function MediaPicker({ open, onClose, onPick, title }: { open: boolean; onClose: () => void; onPick: (m: MediaItem) => void; title: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) {
      d.showModal();
      mediaAction().then((r) => (r.ok ? setItems(r.data) : setError(r.message)));
    } else if (!open && d.open) d.close();
  }, [open]);

  const s = q.trim().toLowerCase();
  const shown = (items ?? []).filter((m) => !s || m.alt.toLowerCase().includes(s) || m.title.toLowerCase().includes(s));

  return (
    <dialog ref={ref} className="sd-dialog" onClose={onClose} aria-labelledby="sd-media-h">
      <div className="sd-row"><h2 id="sd-media-h">{title}</h2><button type="button" className="sd-link" onClick={onClose}>Close</button></div>
      <Uploader compact onDone={(added, errors) => {
        if (errors.length) setError(errors.join(" "));
        if (added[0]) { onPick(added[0]); onClose(); }
      }} />
      {error && <p className="sd-error" role="alert">{error}</p>}
      {items && items.length > 0 && <label className="sd-field"><span>Search the library</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Alt text or title" /></label>}
      {items === null ? <p className="sd-muted">Loading images…</p> : items.length === 0 ? <p className="sd-muted">Nothing uploaded yet.</p> : (
        <ul className="sd-media">
          {shown.map((m) => (
            <li key={m.id}>
              <button type="button" onClick={() => { onPick(m); onClose(); }} title={`${m.alt || "No alt text"} · ${m.width} × ${m.height}`}>
                <Image src={m.src} alt="" width={m.width} height={m.height} sizes="160px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </dialog>
  );
}
