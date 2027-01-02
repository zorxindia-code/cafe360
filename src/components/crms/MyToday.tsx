import Link from "next/link";
import Punch from "./Punch";
import { StatusTag } from "./Tag";
import type { UserDoc } from "@/lib/crms/db";
import { todayFor } from "@/lib/crms/store";
import { durationLabel, minutesBetween, shortDate, timeLabel } from "@/lib/crms/time";

/** The Super Admin's own check in and out for today. No location is asked for. */
export default async function MyToday({ u, now, link = false }: { u: UserDoc; now: Date; link?: boolean }) {
  const t = await todayFor(u, now);
  const r = t.record;
  return (
    <section className="cr-card">
      <div className="cr-row" style={{ marginBottom: 6 }}>
        <h2 style={{ margin: 0 }}>My attendance today {t.open ? <StatusTag s="checked-in" /> : r ? <StatusTag s="present" /> : null}</h2>
        {link && <Link href="/crms/admin/my-attendance">My attendance →</Link>}
      </div>
      <dl className="cr-dl">
        <dt>Check in</dt><dd>{r ? `${timeLabel(r.checkIn.at)}${r.date !== t.today ? ` (${shortDate(r.date)})` : ""}` : "—"}</dd>
        <dt>Check out</dt><dd>{r?.checkOut ? timeLabel(r.checkOut.at) : "—"}</dd>
        <dt>Worked</dt><dd>{r?.durationMin != null ? durationLabel(r.durationMin) : r ? `${durationLabel(minutesBetween(r.checkIn.at, now))} so far` : "—"}</dd>
      </dl>
      <Punch admin canIn={!t.open && !t.day.record} canOut={!!t.open} />
    </section>
  );
}
