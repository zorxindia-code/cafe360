import type { Metadata } from "next";
import { requireUser } from "@/lib/crms/auth";
import { auditList } from "@/lib/crms/store";
import { stampLabel } from "@/lib/crms/time";

export const metadata: Metadata = { title: "Audit log" };

export default async function Page() {
  await requireUser("admin");
  const list = await auditList(undefined, 300);
  return (
    <>
      <h1>Audit log</h1>
      <p className="cr-muted">The latest 300 entries: sign-ins, accounts, password resets, attendance corrections, leave and settings.</p>
      <div className="cr-table-wrap">
        <table className="cr-table">
          <thead><tr><th>When (Dubai)</th><th>Who</th><th>Action</th><th>Detail</th></tr></thead>
          <tbody>
            {list.length ? list.map((a, i) => <tr key={i}><td>{stampLabel(a.at)}</td><td>{a.actor}</td><td>{a.action}</td><td className="cr-wrap">{a.detail}</td></tr>) : <tr><td colSpan={4} className="cr-muted">Nothing yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
