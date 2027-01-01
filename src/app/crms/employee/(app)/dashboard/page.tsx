import type { Metadata } from "next";
import Link from "next/link";
import Calendar from "@/components/crms/Calendar";
import Clock from "@/components/crms/Clock";
import DayDetail from "@/components/crms/DayDetail";
import Flash from "@/components/crms/Flash";
import Punch from "@/components/crms/Punch";
import { LeaveTag, StatusTag } from "@/components/crms/Tag";
import { requireUser } from "@/lib/crms/auth";
import { LEAVE_STATUS, LEAVE_TYPES, getOffice, leaveList, monthFor, todayFor } from "@/lib/crms/store";
import { durationLabel, isMonth, minutesBetween, shortDate, stampLabel, timeLabel } from "@/lib/crms/time";

export const metadata: Metadata = { title: "Dashboard" };
type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function Page({ searchParams }: { searchParams: SP }) {
  const u = await requireUser("employee");
  const sp = await searchParams;
  const now = new Date();
  const t = await todayFor(u, now);
  const ym = isMonth(sp.month) ? sp.month : t.today.slice(0, 7);
  const [office, month, leaves] = await Promise.all([getOffice(), monthFor(u, ym, now), leaveList({ userId: u._id, limit: 5 })]);
  const r = t.record;
  const status = t.open ? "checked-in" : t.day.status;
  const canIn = !t.open && !t.day.record && t.day.status !== "leave" && t.day.status !== "none";
  const selected = typeof sp.day === "string" ? month.days.find((d) => d.date === sp.day) : undefined;
  const href = (q: Record<string, string>) => `/crms/employee/dashboard?${new URLSearchParams(q)}`;
  const last = r?.checkOut ?? r?.checkIn;

  return (
    <>
      <Flash sp={sp} />
      <h1>Hello, {u.name}</h1>
      <Clock initial={stampLabel(now)} />
      <div className="cr-grid2" style={{ marginTop: 12 }}>
        <section className="cr-card">
          <h2>Today <StatusTag s={status} /></h2>
          <dl className="cr-dl">
            <dt>Check in</dt><dd>{r ? `${timeLabel(r.checkIn.at)}${r.date !== t.today ? ` (${shortDate(r.date)})` : ""}` : "—"}</dd>
            <dt>Check out</dt><dd>{r?.checkOut ? timeLabel(r.checkOut.at) : "—"}</dd>
            <dt>Worked</dt><dd>{r?.durationMin != null ? durationLabel(r.durationMin) : r ? `${durationLabel(minutesBetween(r.checkIn.at, now))} so far` : "—"}</dd>
            <dt>Location</dt><dd>{last?.distance != null ? <span className="cr-tag cr-tag-ok">Verified · {last.distance} m from office</span> : "Not checked yet today"}</dd>
          </dl>
          <Punch canIn={canIn} canOut={!!t.open} />
          <p className="cr-muted">Allowed within {office.radius} m of the office. Shift {u.shiftStart}–{u.shiftEnd}.</p>
        </section>
        <section className="cr-card">
          <h2>This month</h2>
          <div className="cr-cards" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
            <div className="cr-stat"><strong>{month.summary.present}</strong><span>Present</span></div>
            <div className="cr-stat"><strong>{month.summary.absent}</strong><span>Absent</span></div>
            <div className="cr-stat"><strong>{month.summary.leave}</strong><span>Approved leave</span></div>
            <div className="cr-stat"><strong>{durationLabel(month.summary.workedMin)}</strong><span>Worked</span></div>
          </div>
          <div className="cr-row" style={{ marginBottom: 6 }}><h2 style={{ margin: 0 }}>Recent leave</h2><Link href="/crms/employee/leave">Request leave →</Link></div>
          {leaves.length ? (
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {leaves.map((l) => <li key={l._id.toHexString()}>{LEAVE_TYPES[l.type]}, {shortDate(l.start)}{l.end !== l.start ? ` – ${shortDate(l.end)}` : ""} ({l.days} d) <LeaveTag s={l.status} label={LEAVE_STATUS[l.status]} /></li>)}
            </ul>
          ) : <p className="cr-muted">No leave requests yet.</p>}
        </section>
      </div>
      <section className="cr-card">
        <Calendar ym={ym} days={month.days} href={href} selected={selected?.date} />
      </section>
      {selected && <DayDetail d={selected} />}
    </>
  );
}
