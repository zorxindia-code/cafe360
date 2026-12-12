"use client";
import { useState, useTransition } from "react";
import { savePageSeoAction } from "@/app/studio/actions";
import type { MediaItem } from "@/lib/journal/store";
import { DESCRIPTION_RANGE, TITLE_RANGE } from "@/lib/seo/analyze";
import type { PAGES, PageSeo } from "@/lib/seo/pages";
import MediaPicker from "./MediaPicker";
import { Count, SearchPreview, SocialPreview } from "./Previews";

type PageDef = (typeof PAGES)[number];
const EMPTY: PageSeo = { title: "", description: "", ogTitle: "", ogDescription: "", ogImage: "", noindex: false };

/** One page's title, description and sharing fields. Empty = the default. */
export default function PageSeoEditor({ page, value, siteOrigin, canEdit }: { page: PageDef; value: Partial<PageSeo>; siteOrigin: string; canEdit: boolean }) {
  const [v, setV] = useState<PageSeo>({ ...EMPTY, ...value });
  const [saved, setSaved] = useState<PageSeo>({ ...EMPTY, ...value });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [picker, setPicker] = useState(false);
  const [pending, start] = useTransition();
  const set = <K extends keyof PageSeo>(k: K, x: PageSeo[K]) => { setV((p) => ({ ...p, [k]: x })); setMsg(null); };
  const dirty = JSON.stringify(v) !== JSON.stringify(saved);

  const title = v.title || page.defaults.title;
  const shownTitle = page.key === "home" ? title : `${title} | CAFE360`;
  const desc = v.description || page.defaults.description;
  const save = () => start(async () => {
    const r = await savePageSeoAction(page.key, { ...v });
    if (!r.ok) return setMsg({ ok: false, text: r.message });
    setSaved(v); setMsg({ ok: true, text: "Saved. The page uses it straight away." });
  });

  return (
    <details className="sd-panel sd-page" open={page.key === "home"}>
      <summary><strong>{page.label}</strong> <span className="sd-muted">{page.path}</span>{Object.values(saved).some(Boolean) && <span className="sd-tag">Customised</span>}</summary>
      <fieldset disabled={!canEdit} className="sd-plain sd-page-grid">
        <div>
          <label className="sd-field"><span>Title {page.key !== "home" && <em>“| CAFE360” is added</em>}</span><input value={v.title} maxLength={70} placeholder={page.defaults.title} onChange={(e) => set("title", e.target.value)} /><Count n={shownTitle.length} min={TITLE_RANGE[0]} max={TITLE_RANGE[1]} /></label>
          <label className="sd-field"><span>Meta description</span><textarea rows={3} value={v.description} maxLength={170} placeholder={page.defaults.description} onChange={(e) => set("description", e.target.value)} /><Count n={desc.length} min={DESCRIPTION_RANGE[0]} max={DESCRIPTION_RANGE[1]} /></label>
          <label className="sd-field"><span>Social title <em>optional</em></span><input value={v.ogTitle} maxLength={90} placeholder={shownTitle} onChange={(e) => set("ogTitle", e.target.value)} /></label>
          <label className="sd-field"><span>Social description <em>optional</em></span><textarea rows={2} value={v.ogDescription} maxLength={200} placeholder={desc} onChange={(e) => set("ogDescription", e.target.value)} /></label>
          <div className="sd-field"><span>Social image <em>optional, the CAFE360 logo image if empty</em></span>
            <div className="sd-inline">
              <button type="button" className="sd-btn sd-btn-line" onClick={() => setPicker(true)}>{v.ogImage ? "Change" : "Choose"}</button>
              {v.ogImage && <button type="button" className="sd-link" onClick={() => set("ogImage", "")}>Use the default</button>}
            </div>
          </div>
          <label className="sd-check"><input type="checkbox" checked={v.noindex} onChange={(e) => set("noindex", e.target.checked)} /> Noindex: keep this page out of search results and the sitemap</label>
          {msg && <p className={msg.ok ? "sd-ok" : "sd-error"} role={msg.ok ? "status" : "alert"}>{msg.text}</p>}
          {canEdit && <div className="sd-inline"><button className="sd-btn" type="button" disabled={pending || !dirty} onClick={save}>Save {page.label}</button>{dirty && <span className="sd-muted">Not saved</span>}</div>}
        </div>
        <div>
          <SearchPreview url={`${siteOrigin}${page.path === "/" ? "" : page.path}`} title={shownTitle} description={desc} />
          <SocialPreview host={siteOrigin.replace(/^https?:\/\//, "")} title={v.ogTitle || shownTitle} description={v.ogDescription || desc} image={v.ogImage || "/images/og.png"} />
        </div>
      </fieldset>
      <MediaPicker open={picker} onClose={() => setPicker(false)} title={`Social image: ${page.label}`} onPick={(m: MediaItem) => set("ogImage", m.src)} />
    </details>
  );
}
