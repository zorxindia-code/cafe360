"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveBusinessAction } from "@/app/studio/actions";
import type { BusinessInfo, BusinessOverrides } from "@/lib/seo/business";

const FIELDS: { k: keyof BusinessInfo; label: string; hint?: string; rows?: number; max: number }[] = [
  { k: "description", label: "Business description", hint: "for search engines, one or two sentences", rows: 3, max: 300 },
  { k: "address", label: "Address", hint: "as shown on the site, one line per row", rows: 4, max: 500 },
  { k: "streetAddress", label: "Street address", hint: "for structured data", max: 200 },
  { k: "phone", label: "Phone", hint: "international format", max: 30 },
  { k: "email", label: "Email", max: 120 },
  { k: "hoursText", label: "Opening hours", hint: "as shown on the site", max: 60 },
  { k: "opens", label: "Opens", hint: "24-hour, every day", max: 5 },
  { k: "closes", label: "Closes", hint: "24-hour, every day", max: 5 },
  { k: "instagram", label: "Instagram", hint: "https://instagram.com/…", max: 200 },
  { k: "facebook", label: "Facebook", hint: "https://facebook.com/…", max: 200 },
  { k: "tiktok", label: "TikTok", hint: "https://tiktok.com/@…", max: 200 },
];

export default function BusinessEditor({ value, defaults, canEdit }: { value: BusinessOverrides; defaults: BusinessInfo; canEdit: boolean }) {
  const router = useRouter();
  const [v, setV] = useState<BusinessOverrides>(value);
  const [msg, setMsg] = useState<{ ok: boolean; text: string; field?: string } | null>(null);
  const [pending, start] = useTransition();
  const save = () => start(async () => {
    const r = await saveBusinessAction({ ...v });
    if (!r.ok) return setMsg({ ok: false, text: r.message, field: r.field });
    setMsg({ ok: true, text: "Saved. The site and its structured data use the new details." });
    router.refresh();
  });
  return (
    <fieldset className="sd-col-main sd-plain" disabled={!canEdit}>
      <section className="sd-panel">
        <h2>Business details</h2>
        <div className="sd-form-grid">
          {FIELDS.map((f) => (
            <label key={f.k} className={`sd-field${f.rows ? " sd-span2" : ""}`}>
              <span>{f.label} {f.hint && <em>{f.hint}</em>}</span>
              {f.rows ? <textarea rows={f.rows} maxLength={f.max} value={v[f.k] ?? ""} placeholder={defaults[f.k]} onChange={(e) => setV((p) => ({ ...p, [f.k]: e.target.value }))} />
                : <input maxLength={f.max} value={v[f.k] ?? ""} placeholder={defaults[f.k]} onChange={(e) => setV((p) => ({ ...p, [f.k]: e.target.value }))} />}
              {msg && !msg.ok && msg.field === f.k && <span className="sd-error" role="alert">{msg.text}</span>}
            </label>
          ))}
        </div>
        {msg && (msg.ok || !msg.field) && <p className={msg.ok ? "sd-ok" : "sd-error"} role={msg.ok ? "status" : "alert"}>{msg.text}</p>}
        {canEdit && <div className="sd-inline"><button className="sd-btn" type="button" disabled={pending} onClick={save}>Save business details</button></div>}
      </section>
    </fieldset>
  );
}
