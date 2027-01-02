import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Calendar from "@/components/crms/Calendar";
import CorrectionForm from "@/components/crms/CorrectionForm";
import DayDetail from "@/components/crms/DayDetail";
import EmployeeFields from "@/components/crms/EmployeeFields";
import Flash from "@/components/crms/Flash";
import { LeaveTag, StatusTag } from "@/components/crms/Tag";
import { resetPasswordAction, setActiveAction, updateEmployeeAction } from "@/app/crms/actions";
import { requireUser } from "@/lib/crms/auth";
import { TEMP_MIN } from "@/lib/crms/password";
import { LEAVE_STATUS, LEAVE_TYPES, auditList, employee, leaveList, monthFor } from "@/lib/crms/store";
import { dateKey, durationLabel, isMonth, monthLabel, shortDate, stampLabel, timeLabel } from "@/lib/crms/time";

export const metadata: Metadata = { title: "Employee" };

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireUser("admin");
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const u = await employee(id).catch(() => null);
  if (!u) notFound();
  const now = new Date();
  const ym = isMonth(sp.month) ? sp.month : dateKey(now).slice(0, 7);
  const [month, leaves, log] = await Promise.all([monthFor(u, ym, now), leaveList({ userId: u._id }), auditList(u._id, 30)]);
  const selected = typeof sp.day === "string" ? month.days.find((d) => d.date === sp.day) : undefined;
  const base = `/crms/admin/employees/${id}`;
  const href = (q: Record<string, string>) => `${base}?${new URLSearchParams(q)}`;
  const here = selected ? href({ month: ym, day: selected.date }) : href({ month: ym });
  const worked = month.days.filter((d) => d.record);
  return (
    <>
      <Flash sp={sp} />
      <p className="cr-muted"><Link href="/crms/admin/employees">← Employees</Link></p>
      <div className="cr-row">
        <div><h1>{u.name}</h1><p className="cr-muted">{u.employeeId} · {u.designation} · {u.email}</p></div>
        <form action={setActiveAction}>
          <input type="hidden" name="id" value={id} /><input type="hidden" name="back" value={here} />
          <input type="hidden" name="active" value={u.active ? "false" : "true"} />
          {u.active ? <span className="cr-tag cr-tag-ok">Active</span> : <span className="cr-tag cr-tag-bad">Deactivated</span>}{" "}
          <button className="cr-btn cr-btn-line" type="submit">{u.active ? "Deactivate" : "Activate"}</button>
        </form>
      </div>

      <section className="cr-card">
        <Calendar ym={ym} days={month.days} href={href} selected={selected?.date} />
        <p className="cr-muted" style={{ marginTop: 10 }}>{monthLabel(ym)}: {month.summary.present} present, {month.summary.absent} absent, {month.summary.leave} on leave, {durationLabel(month.summary.workedMin)} worked.</p>
      </section>
      {selected && (
        <>
          <DayDetail d={selected} admin />
          <section className="cr-card"><h2>Correct {shortDate(selected.date)}</h2><CorrectionForm back={here} id={id} date={selected.date} record={selected.record} /></section>
        </>
      )}

      <h2>Attendance history, {monthLabel(ym)}</h2>
      <div className="cr-table-wrap" style={{ marginBottom: 18 }}>
        <table className="cr-table">
          <thead><tr><th>Date</th><th>Check in</th><th>Check out</th><th>Worked</th><th>Distance in / out</th><th>Status</th></tr></thead>
          <tbody>
            {worked.length ? worked.map((d) => (
              <tr key={d.date}>
                <td><Link href={href({ month: ym, day: d.date })} scroll={false}>{shortDate(d.date)}</Link></td>
                <td>{timeLabel(d.record!.checkIn.at)}</td><td>{d.record!.checkOut ? stampLabel(d.record!.checkOut.at) : "—"}</td>
                <td>{durationLabel(d.record!.durationMin)}</td>
                <td>{d.record!.checkIn.distance ?? "manual"} / {d.record!.checkOut ? d.record!.checkOut.distance ?? "manual" : "—"}{d.record!.corrections.length ? " · corrected" : ""}</td>
                <td><StatusTag s={d.status} /></td>
              </tr>
            )) : <tr><td colSpan={6} className="cr-muted">No attendance this month.</td></tr>}
          </tbody>
        </table>
      </div>

      <h2>Leave history</h2>
      <div className="cr-table-wrap" style={{ marginBottom: 18 }}>
        <table className="cr-table">
          <thead><tr><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Reason</th><th>Status</th><th>Note</th></tr></thead>
          <tbody>
            {leaves.length ? leaves.map((l) => (
              <tr key={l._id.toHexString()}><td>{LEAVE_TYPES[l.type]}</td><td>{shortDate(l.start)}</td><td>{shortDate(l.end)}</td><td>{l.days}</td><td className="cr-wrap">{l.reason}</td><td><LeaveTag s={l.status} label={LEAVE_STATUS[l.status]} /></td><td className="cr-wrap">{l.note ?? ""}</td></tr>
            )) : <tr><td colSpan={7} className="cr-muted">No leave requests.</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="cr-grid2">
        <section className="cr-card">
          <h2>Details and schedule</h2>
          <form action={updateEmployeeAction} className="cr-form">
            <input type="hidden" name="id" value={id} /><input type="hidden" name="back" value={here} />
            <EmployeeFields u={u} />
            <div><button className="cr-btn" type="submit">Save details</button></div>
          </form>
        </section>
        <div>
          <section className="cr-card">
            <h2>Reset password</h2>
            <form action={resetPasswordAction} className="cr-form">
              <input type="hidden" name="id" value={id} /><input type="hidden" name="back" value={here} />
              <label className="cr-field"><span>New temporary password (at least {TEMP_MIN} characters)</span><input name="password" type="text" autoComplete="off" required minLength={TEMP_MIN} /></label>
              <p className="cr-muted">Signs the employee out. They must choose a new password at next sign-in.</p>
              <div><button className="cr-btn cr-btn-line" type="submit">Reset password</button></div>
            </form>
          </section>
          <section className="cr-card">
            <h2>Recent changes</h2>
            {log.length ? <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13 }}>{log.map((a, i) => <li key={i}>{stampLabel(a.at)} · {a.action} · {a.actor}{a.detail ? ` · ${a.detail}` : ""}</li>)}</ul> : <p className="cr-muted">Nothing yet.</p>}
            <p className="cr-muted">Last sign-in: {stampLabel(u.lastLoginAt)}</p>
          </section>
        </div>
      </div>
    </>
  );
}
