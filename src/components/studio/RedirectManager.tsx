"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteRedirectAction, saveRedirectAction } from "@/app/studio/actions";
import type { Redirect } from "@/lib/seo/redirects";
import { formatDateTime } from "./format";

export default function RedirectManager({ list, issues, canEdit }: { list: Redirect[]; issues: { from: string; message: string }[]; canEdit: boolean }) {
  const router = useRouter();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [permanent, setPermanent] = useState(true);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const add = () => start(async () => {
    const r = await saveRedirectAction({ from, to, permanent, note });
    if (!r.ok) return setMsg({ ok: false, text: r.message });
    setFrom(""); setTo(""); setNote(""); setMsg({ ok: true, text: "Redirect saved. It works straight away." });
    router.refresh();
  });
  const del = (f: string) => { if (window.confirm(`Remove the redirect from ${f}?`)) start(async () => { const r = await deleteRedirectAction(f); setMsg(r.ok ? { ok: true, text: "Redirect removed." } : { ok: false, text: r.message }); router.refresh(); }); };
  const issueOf = (f: string) => issues.find((i) => i.from === f)?.message;
  return (
    <>
      {canEdit && (
        <div className="sd-redirect-form">
          <label className="sd-field"><span>From</span><input value={from} maxLength={200} placeholder="/blog/old-address" onChange={(e) => setFrom(e.target.value)} /></label>
          <label className="sd-field"><span>To</span><input value={to} maxLength={500} placeholder="/blog/new-address or https://…" onChange={(e) => setTo(e.target.value)} /></label>
          <label className="sd-field"><span>Type</span><select value={permanent ? "1" : "0"} onChange={(e) => setPermanent(e.target.value === "1")}><option value="1">Permanent (308)</option><option value="0">Temporary (307)</option></select></label>
          <label className="sd-field"><span>Note <em>optional</em></span><input value={note} maxLength={140} onChange={(e) => setNote(e.target.value)} /></label>
          <button className="sd-btn" type="button" disabled={pending || !from || !to} onClick={add}>Add redirect</button>
        </div>
      )}
      {msg && <p className={msg.ok ? "sd-ok" : "sd-error"} role={msg.ok ? "status" : "alert"}>{msg.text}</p>}
      {list.length === 0 ? <p className="sd-muted">No redirects yet.</p> : (
        <div className="sd-table-wrap">
          <table className="sd-table">
            <thead><tr><th>From</th><th>To</th><th>Type</th><th className="sd-hide-s">Added</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.from}>
                  <td><code>{r.from}</code>{issueOf(r.from) && <div className="sd-error">{issueOf(r.from)}</div>}</td>
                  <td><code>{r.to}</code>{r.note && <div className="sd-muted">{r.note}</div>}</td>
                  <td>{r.permanent ? "308" : "307"}{r.auto && <div className="sd-muted">automatic</div>}</td>
                  <td className="sd-hide-s">{formatDateTime(r.at)}<div className="sd-muted">{r.by}</div></td>
                  <td>{canEdit && <button type="button" className="sd-link sd-link-danger" disabled={pending} onClick={() => del(r.from)}>Remove</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
