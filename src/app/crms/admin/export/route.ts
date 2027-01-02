import { requireUser } from "@/lib/crms/auth";
import { LEAVE_STATUS, LEAVE_TYPES, audit, employees, leaveList, monthGrid } from "@/lib/crms/store";
import { STATUS_LABEL } from "@/lib/crms/status";
import { dateKey, isMonth, stampLabel, timeLabel } from "@/lib/crms/time";

/** Monthly CSV exports for the Super Admin: attendance (one row per employee per day) or leave. */
const cell = (v: unknown) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // never a formula in a spreadsheet
  return `"${s.replace(/"/g, '""')}"`;
};
const csv = (rows: unknown[][]) => "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";

export async function GET(req: Request) {
  const admin = await requireUser("admin");
  const url = new URL(req.url);
  const month = url.searchParams.get("month") ?? "";
  const type = url.searchParams.get("type") === "leave" ? "leave" : "attendance";
  if (!isMonth(month)) return new Response("Choose a month (YYYY-MM).", { status: 400 });
  let rows: unknown[][];
  if (type === "attendance") {
    const { rows: grid } = await monthGrid(month);
    rows = [["Employee ID", "Name", "Date", "Status", "Check in", "Check out", "Check-out date", "Worked (minutes)", "Check-in distance (m)", "Check-out distance (m)", "Check-in IP", "Check-out IP", "Corrected"]];
    for (const { u, days } of grid) for (const d of days) {
      const r = d.record;
      rows.push([u.employeeId, u.name, d.date, STATUS_LABEL[d.status], r ? timeLabel(r.checkIn.at) : "", r?.checkOut ? timeLabel(r.checkOut.at) : "", r?.checkOut ? dateKey(r.checkOut.at) : "", r?.durationMin ?? "", r?.checkIn.distance ?? "", r?.checkOut?.distance ?? "", r?.checkIn.ip ?? "", r?.checkOut?.ip ?? "", r?.corrections.length ? "yes" : ""]);
    }
  } else {
    const [people, list] = await Promise.all([employees(), leaveList({ month })]);
    const byId = new Map(people.map((u) => [u._id.toHexString(), u]));
    rows = [["Employee ID", "Name", "Type", "Start", "End", "Days", "Reason", "Status", "Decided", "Decided by", "Note"]];
    for (const l of list) {
      const u = byId.get(l.userId.toHexString());
      rows.push([u?.employeeId, u?.name, LEAVE_TYPES[l.type], l.start, l.end, l.days, l.reason, LEAVE_STATUS[l.status], l.decidedAt ? stampLabel(l.decidedAt) : "", l.decidedBy ?? "", l.note ?? ""]);
    }
  }
  await audit(admin, "export", `${type} ${month}`);
  return new Response(csv(rows), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="cafe360-${type}-${month}.csv"`, "Cache-Control": "no-store" } });
}
