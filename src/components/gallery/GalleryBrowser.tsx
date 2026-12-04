"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gallery, galleryKinds } from "@/data/gallery";
import GalleryImage from "./GalleryImage";

export default function GalleryBrowser() {
  const [kind, setKind] = useState("");
  const [at, setAt] = useState<number | null>(null);
  const box = useRef<HTMLDialogElement>(null);
  const list = kind ? gallery.filter((g) => g.kind === kind) : gallery;
  useEffect(() => { if (at !== null && !box.current?.open) box.current?.showModal(); }, [at]);
  useLayoutEffect(() => { const d = box.current; return () => d?.close(); }, []);
  const move = (d: number) => setAt((v) => (v === null ? v : (v + d + list.length) % list.length));
  const x0 = useRef<number | null>(null);
  const g = at === null ? null : list[at];
  return (
    <>
      <div className="chips" role="group" aria-label="Filter photos">
        {["", ...galleryKinds].map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>{k || "All"}</button>)}
      </div>
      <ul className="masonry">
        {list.map((x, i) => (
          <li key={x.id}><button type="button" aria-haspopup="dialog" aria-label={`Open photo: ${x.alt}`} onClick={() => setAt(i)}><GalleryImage item={{ ...x, alt: "" }} sizes="(max-width:760px) 48vw, 32vw" eager={i < 4} /></button></li>
        ))}
      </ul>
      <dialog
        ref={box} className="lightbox" aria-label="Photo viewer" data-lenis-prevent onClose={() => setAt(null)}
        onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}
        onPointerDown={(e) => { x0.current = e.clientX; }}
        onPointerUp={(e) => { const d = e.clientX - (x0.current ?? e.clientX); x0.current = null; if (Math.abs(d) > 50) move(d < 0 ? 1 : -1); }}
      >
        {g && (
          <>
            <div className="lb-top"><p aria-live="polite">{(at ?? 0) + 1} / {list.length}</p><button type="button" onClick={() => box.current?.close()}>Close</button></div>
            <div className="lb-img"><GalleryImage key={g.id} item={g} sizes="100vw" eager /></div>
            <div className="lb-bottom"><button type="button" onClick={() => move(-1)}>Previous</button><p>{g.alt}</p><button type="button" onClick={() => move(1)}>Next</button></div>
          </>
        )}
      </dialog>
    </>
  );
}
