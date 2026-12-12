"use client";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addKeywordsAction, deleteKeywordAction, updateKeywordAction } from "@/app/studio/actions";
import { KEYWORD_STATUSES, KEYWORD_TYPES, STATUS_LABELS, TYPE_LABELS, type Keyword, type KeywordStatus, type KeywordType, type KeywordUse } from "@/lib/seo/keywords";

type Row = Keyword & { uses: KeywordUse[]; conflict: boolean };
type Target = { id: string; label: string };

export default function KeywordPlanner({ rows, targets, canEdit }: { rows: Row[]; targets: Target[]; canEdit: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [raw, setRaw] = useState("");
  const [nf, setNf] = useState({ type: "primary" as KeywordType, target: "", group: "", status: "planned" as KeywordStatus, notes: "" });
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("");
  const [status, setStatus] = useState("");
  const label = (id: string) => targets.find((t) => t.id === id)?.label ?? (id ? "Removed article" : "—");
  const groups = useMemo(() => [...new Set(rows.map((r) => r.group).filter(Boolean))].sort(), [rows]);
  const shown = rows.filter((r) => (!group || r.group === group) && (!status || r.status === status) && (!q || r.keyword.includes(q.toLowerCase().trim())));

  const done = (ok: boolean, text: string) => { setMsg({ ok, text }); if (ok) router.refresh(); };
  const add = () => start(async () => { const r = await addKeywordsAction(raw, nf); if (r.ok) setRaw(""); done(r.ok, r.ok ? `${r.data} keyword${r.data === 1 ? "" : "s"} added.` : r.message); });
  const update = (k: Row, patch: Partial<Keyword>) => start(async () => { const r = await updateKeywordAction(k.id, { type: k.type, target: k.target, group: k.group, status: k.status, notes: k.notes, ...patch }); done(r.ok, r.ok ? "Saved." : r.message); });
  const remove = (k: Row) => { if (window.confirm(`Remove “${k.keyword}” from the plan?`)) start(async () => { const r = await deleteKeywordAction(k.id); done(r.ok, r.ok ? "Removed." : r.message); }); };
  const counts = KEYWORD_STATUSES.map((s) => [s, rows.filter((r) => r.status === s).length] as const);

  return (
    <>
      <section className="sd-stats sd-stats-4" aria-label="Keyword plan">
        <div className="sd-stat"><strong>{rows.length}</strong><span>Keywords</span></div>
        {counts.map(([s, n]) => <div key={s} className="sd-stat"><strong>{n}</strong><span>{STATUS_LABELS[s]}</span></div>)}
      </section>
      {canEdit && (
        <section className="sd-panel">
          <h2>Add keywords</h2>
          <div className="sd-form-grid">
            <label className="sd-field sd-span2"><span>Keywords <em>one per line or comma-separated, up to 50</em></span><textarea rows={3} value={raw} onChange={(e) => setRaw(e.target.value)} placeholder={"specialty coffee dubai\nbreakfast nad al sheba"} /></label>
            <label className="sd-field"><span>Type</span><select value={nf.type} onChange={(e) => setNf({ ...nf, type: e.target.value as KeywordType })}>{KEYWORD_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}</select></label>
            <label className="sd-field"><span>Target</span><select value={nf.target} onChange={(e) => setNf({ ...nf, target: e.target.value })}><option value="">Not decided</option>{targets.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select></label>
            <label className="sd-field"><span>Group <em>e.g. coffee, brunch, location</em></span><input list="sd-kw-groups" value={nf.group} maxLength={40} onChange={(e) => setNf({ ...nf, group: e.target.value })} /></label>
            <label className="sd-field"><span>Status</span><select value={nf.status} onChange={(e) => setNf({ ...nf, status: e.target.value as KeywordStatus })}>{KEYWORD_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}</select></label>
            <label className="sd-field sd-span2"><span>Notes <em>optional, e.g. the article idea</em></span><input value={nf.notes} maxLength={300} onChange={(e) => setNf({ ...nf, notes: e.target.value })} /></label>
          </div>
          <datalist id="sd-kw-groups">{groups.map((g) => <option key={g} value={g} />)}</datalist>
          <div className="sd-inline"><button className="sd-btn" type="button" disabled={pending || !raw.trim()} onClick={add}>Add to the plan</button></div>
        </section>
      )}
      {msg && <p className={msg.ok ? "sd-ok" : "sd-error"} role={msg.ok ? "status" : "alert"}>{msg.text}</p>}
      <div className="sd-filters">
        <label className="sd-field"><span>Search</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <label className="sd-field"><span>Group</span><select value={group} onChange={(e) => setGroup(e.target.value)}><option value="">All</option>{groups.map((g) => <option key={g}>{g}</option>)}</select></label>
        <label className="sd-field"><span>Status</span><select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All</option>{KEYWORD_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}</select></label>
      </div>
      {shown.length === 0 ? <p className="sd-empty">{rows.length ? "No keywords match." : "No keywords planned yet."}</p> : (
        <div className="sd-table-wrap">
          <table className="sd-table">
            <thead><tr><th>Keyword</th><th>Type</th><th>Target</th><th className="sd-hide-s">Group</th><th>Status</th><th className="sd-hide-s">In use</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {shown.map((k) => (
                <tr key={k.id}>
                  <td><strong>{k.keyword}</strong>{k.conflict && <div className="sd-error">Primary on more than one page</div>}{k.notes && <div className="sd-muted">{k.notes}</div>}</td>
                  <td>{canEdit ? <select aria-label="Type" value={k.type} disabled={pending} onChange={(e) => update(k, { type: e.target.value as KeywordType })}>{KEYWORD_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}</select> : TYPE_LABELS[k.type]}</td>
                  <td>{canEdit ? <select aria-label="Target" value={k.target} disabled={pending} onChange={(e) => update(k, { target: e.target.value })}><option value="">Not decided</option>{targets.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select> : label(k.target)}</td>
                  <td className="sd-hide-s">{k.group || <span className="sd-muted">—</span>}</td>
                  <td>{canEdit ? <select aria-label="Status" value={k.status} disabled={pending} onChange={(e) => update(k, { status: e.target.value as KeywordStatus })}>{KEYWORD_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}</select> : STATUS_LABELS[k.status]}</td>
                  <td className="sd-hide-s">{k.uses.length ? k.uses.map((x, i) => <div key={i}>{x.where} <span className="sd-muted">· {x.how}</span></div>) : <span className="sd-muted">Not used yet</span>}</td>
                  <td>{canEdit && <button type="button" className="sd-link sd-link-danger" disabled={pending} onClick={() => remove(k)}>Remove</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
