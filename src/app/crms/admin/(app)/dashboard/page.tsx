import type { Metadata } from "next";
import Link from "next/link";
import Flash from "@/components/crms/Flash";
import MyToday from "@/components/crms/MyToday";
import { StatusTag } from "@/components/crms/Tag";
import { requireUser } from "@/lib/crms/auth";
import { dayOverview } from "@/lib/crms/store";
import { dateKey, durationLabel, isDate, longDate, minutesBetween, timeLabel } from "@/lib/crms/time";

export const metadata: Metadata = { title: "Admin dashboard" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const u = await requireUser("admin");
  const sp = await searchParams;
  const now = new Date();
  const date = isDate(sp.date) ? sp.date : dateKey(now);
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const { cards, rows } = await dayOverview(date, q, now);
  const card = (n: number, label: string, href?: string) => href ? <Link className="cr-stat" href={href} style={{ textDecoration: "none" }}><strong>{n}</strong><span>{label}</span></Link> : <div className="cr-stat"><strong>{n}</strong><span>{label}</span></div>;
  return (
    <>
      <Flash sp={sp} />
      <div className="cr-row">
        <div><h1>Dashboard</h1><p className="cr-muted">{longDate(date)} · Dubai time</p></div>
        <form className="cr-inline" method="get">
          <label className="cr-field"><span>Date</span><input type="date" name="date" defaultValue={date} /></label>
          <label className="cr-field"><span>Search employee</span><input type="search" name="q" defaultValue={q} placeholder="Name or ID" /></label>
          <button className="cr-btn cr-btn-line" type="submit">Show</button>
        </form>
      </div>
      <MyToday u={u} now={now} link />
      <section className="cr-cards" aria-label="Summary">
        {card(cards.active, "Active employees", "/crms/admin/employees")}
        {card(cards.scheduled, "Scheduled")}
        {card(cards.present, "Present")}
        {card(cards.checkedIn, "Currently checked in")}
        {card(cards.checkedOut, "Checked out")}
        {card(cards.notYet, "Not checked in yet")}
        {card(cards.absent, "Absent")}
        {card(cards.leave, "On approved leave")}
        {card(cards.pendingLeave, "Pending leave requests", "/crms/admin/leave?status=pending")}
      </section>
      <h2>Attendance on {longDate(date)}</h2>
      <div className="cr-table-wrap">
        <table className="cr-table">
          <thead><tr><th>Employee</th><th>ID</th><th>Check in</th><th>Check out</th><th>Worked</th><th>Status</th></tr></thead>
          <tbody>
            {rows.length ? rows.map(({ u, day }) => {
              const r = day.record;
              return (
                <tr key={u._id.toHexString()}>
                  <td><Link href={`/crms/admin/employees/${u._id.toHexString()}?month=${date.slice(0, 7)}&day=${date}`}>{u.name}</Link>{!u.active && <span className="cr-muted"> (deactivated)</span>}</td>
                  <td>{u.employeeId}</td>
                  <td>{timeLabel(r?.checkIn.at)}</td>
                  <td>{r?.checkOut ? `${timeLabel(r.checkOut.at)}${dateKey(r.checkOut.at) !== r.date ? " (next day)" : ""}` : "—"}</td>
                  <td>{r?.durationMin != null ? durationLabel(r.durationMin) : r ? `${durationLabel(minutesBetween(r.checkIn.at, now))} so far` : "—"}</td>
                  <td><StatusTag s={day.status} /></td>
                </tr>
              );
            }) : <tr><td colSpan={6} className="cr-muted">{q ? "No employee matches this search." : "No employees yet."}</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
