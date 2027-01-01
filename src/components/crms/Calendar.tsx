import Link from "next/link";
import type { Day } from "@/lib/crms/store";
import { STATUS_LABEL, STATUS_SHORT, STATUS_TONE } from "@/lib/crms/status";
import { WEEKDAYS, monthLabel, shiftMonth, timeLabel, weekday } from "@/lib/crms/time";

/** A month of attendance. Each day links to its details (?day=) under the calendar. */
export default function Calendar({ ym, days, href, selected }: { ym: string; days: Day[]; href: (q: Record<string, string>) => string; selected?: string }) {
  const lead = weekday(days[0].date);
  return (
    <div>
      <div className="cr-row">
        <Link className="cr-btn cr-btn-line" href={href({ month: shiftMonth(ym, -1) })} aria-label="Previous month">← Prev</Link>
        <h2 style={{ margin: 0 }}>{monthLabel(ym)}</h2>
        <Link className="cr-btn cr-btn-line" href={href({ month: shiftMonth(ym, 1) })} aria-label="Next month">Next →</Link>
      </div>
      <div className="cr-cal">
        {WEEKDAYS.map((w) => <div key={w} className="cr-cal-head">{w}</div>)}
        {Array.from({ length: lead }, (_, i) => <span key={`x${i}`} aria-hidden="true" />)}
        {days.map((d) => {
          const tone = STATUS_TONE[d.status];
          const muted = d.status === "off" || d.status === "holiday" || d.status === "none" || d.status === "pending";
          return (
            <Link key={d.date} href={href({ month: ym, day: d.date })} scroll={false} aria-current={selected === d.date ? "date" : undefined}
              className={tone ? `cr-day-${tone}` : muted ? "cr-day-muted" : undefined} aria-label={`${d.date}: ${STATUS_LABEL[d.status]}`}>
              <b>{Number(d.date.slice(8))}</b>
              <span className="cr-wide">{d.status === "none" ? "" : STATUS_LABEL[d.status]}</span>
              <span className="cr-narrow" aria-hidden="true">{STATUS_SHORT[d.status]}</span>
              {d.record && <span className="cr-wide">{timeLabel(d.record.checkIn.at)}{d.record.checkOut ? `–${timeLabel(d.record.checkOut.at)}` : ""}</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
