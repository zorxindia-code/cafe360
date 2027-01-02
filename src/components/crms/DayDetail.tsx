import { Fragment } from "react";
import type { Day } from "@/lib/crms/store";
import { LEAVE_TYPES } from "@/lib/crms/store";
import { durationLabel, longDate, stampLabel, timeLabel } from "@/lib/crms/time";
import { StatusTag } from "./Tag";

type Where = { distance: number | null; accuracy: number | null; ip?: string | null; noLocation?: boolean } | null;
// The admin sees the measured distance and network address; an employee only whether it was verified.
const where = (p: Where, admin: boolean) =>
  !p ? "—" : p.noLocation ? `No location${p.ip ? ` · IP ${p.ip}` : ""}` : p.distance == null ? "Manual entry" : admin ? `${p.distance} m from office (±${p.accuracy} m)${p.ip ? ` · IP ${p.ip}` : ""}` : "Verified at the office";

export default function DayDetail({ d, admin = false }: { d: Day; admin?: boolean }) {
  const r = d.record;
  return (
    <div className="cr-card">
      <h2>{longDate(d.date)} <StatusTag s={d.status} /></h2>
      <dl className="cr-dl">
        <dt>Check in</dt><dd>{r ? `${timeLabel(r.checkIn.at)} · ${where(r.checkIn, admin)}` : "—"}</dd>
        <dt>Check out</dt><dd>{r?.checkOut ? `${stampLabel(r.checkOut.at)} · ${where(r.checkOut, admin)}` : r ? "Not yet" : "—"}</dd>
        <dt>Worked</dt><dd>{durationLabel(r?.durationMin)}</dd>
        {d.holiday && <><dt>Holiday</dt><dd>{d.holiday}</dd></>}
        {d.leave && <><dt>Leave</dt><dd>{LEAVE_TYPES[d.leave.type]} ({d.leave.start} to {d.leave.end})</dd></>}
        {r?.corrections.map((c, i) => <Fragment key={i}><dt>Corrected</dt><dd>{stampLabel(c.at)} by {c.by}: {c.before} → {c.after}. {c.reason}</dd></Fragment>)}
      </dl>
    </div>
  );
}
