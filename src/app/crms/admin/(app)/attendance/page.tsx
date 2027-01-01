import type { Metadata } from "next";
import Link from "next/link";
import CorrectionForm from "@/components/crms/CorrectionForm";
import Flash from "@/components/crms/Flash";
import { requireUser } from "@/lib/crms/auth";
import { STATUS_LABEL, STATUS_TONE, type DayStatus } from "@/lib/crms/status";
import { employees, monthGrid } from "@/lib/crms/store";
import { WEEKDAYS, dateKey, isMonth, monthLabel, shiftMonth, weekday } from "@/lib/crms/time";

export const metadata: Metadata = { title: "Attendance" };
const SHORT: Record<DayStatus, string> = { present: "P", "checked-in": "In", absent: "A", leave: "L", off: "Off", holiday: "H", pending: "·", none: "" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireUser("admin");
  const sp = await searchParams;
  const ym = isMonth(sp.month) ? sp.month : dateKey(new Date()).slice(0, 7);
  const [{ dates, rows }, people] = await Promise.all([monthGrid(ym), employees({ activeOnly: true })]);
  return (
    <>
      <Flash sp={sp} />
      <div className="cr-row">
        <h1>Attendance</h1>
        <div className="cr-inline">
          <a className="cr-btn cr-btn-line" href={`/crms/admin/export?type=attendance&month=${ym}`}>Export attendance CSV</a>
          <a className="cr-btn cr-btn-line" href={`/crms/admin/export?type=leave&month=${ym}`}>Export leave CSV</a>
        </div>
      </div>
      <div className="cr-row">
        <Link className="cr-btn cr-btn-line" href={`?month=${shiftMonth(ym, -1)}`}>← Prev</Link>
        <h2 style={{ margin: 0 }}>{monthLabel(ym)}</h2>
        <Link className="cr-btn cr-btn-line" href={`?month=${shiftMonth(ym, 1)}`}>Next →</Link>
      </div>
      <p className="cr-muted">{Object.entries(SHORT).filter(([, v]) => v).map(([k, v]) => `${v} ${STATUS_LABEL[k as DayStatus]}`).join(" · ")}. Select a name for the calendar and history.</p>
      <div className="cr-table-wrap" style={{ marginBottom: 18 }}>
        <table className="cr-table cr-grid-table">
          <thead><tr><th>Employee</th>{dates.map((d) => <th key={d}>{Number(d.slice(8))}<br />{WEEKDAYS[weekday(d)].slice(0, 2)}</th>)}</tr></thead>
          <tbody>
            {rows.length ? rows.map(({ u, days }) => (
              <tr key={u._id.toHexString()}>
                <td><Link href={`/crms/admin/employees/${u._id.toHexString()}?month=${ym}`}>{u.name}</Link></td>
                {days.map((d) => {
                  const tone = STATUS_TONE[d.status];
                  return <td key={d.date} title={`${d.date}: ${STATUS_LABEL[d.status]}`}><Link href={`/crms/admin/employees/${u._id.toHexString()}?month=${ym}&day=${d.date}`} className={tone ? `cr-tag cr-tag-${tone}` : "cr-muted"} style={{ textDecoration: "none", padding: tone ? "1px 5px" : 0 }}>{SHORT[d.status]}</Link></td>;
                })}
              </tr>
            )) : <tr><td colSpan={dates.length + 1} className="cr-muted">No employees yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <section className="cr-card">
        <h2>Manual correction</h2>
        <p className="cr-muted">Adds or changes a day&apos;s check-in and check-out. The reason and the old and new times are kept with the record and in the audit log.</p>
        <CorrectionForm back={`/crms/admin/attendance?month=${ym}`} people={people} />
      </section>
    </>
  );
}
