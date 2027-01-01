import type { Metadata } from "next";
import Link from "next/link";
import Flash from "@/components/crms/Flash";
import { LeaveTag } from "@/components/crms/Tag";
import { decideLeaveAction } from "@/app/crms/actions";
import { requireUser } from "@/lib/crms/auth";
import type { LeaveStatus } from "@/lib/crms/db";
import { LEAVE_STATUS, LEAVE_TYPES, employees, leaveList } from "@/lib/crms/store";
import { isMonth, shortDate, stampLabel } from "@/lib/crms/time";
import { ObjectId } from "mongodb";

export const metadata: Metadata = { title: "Leave requests" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireUser("admin");
  const sp = await searchParams;
  const emp = typeof sp.employee === "string" && ObjectId.isValid(sp.employee) ? sp.employee : "";
  const month = isMonth(sp.month) ? sp.month : "";
  const status = typeof sp.status === "string" && sp.status in LEAVE_STATUS ? (sp.status as LeaveStatus) : undefined;
  const [people, list] = await Promise.all([employees(), leaveList({ userId: emp ? new ObjectId(emp) : undefined, month, status })]);
  const name = new Map(people.map((u) => [u._id.toHexString(), u]));
  const here = `/crms/admin/leave?${new URLSearchParams({ ...(emp && { employee: emp }), ...(month && { month }), ...(status && { status }) })}`;
  return (
    <>
      <Flash sp={sp} />
      <h1>Leave requests</h1>
      <form className="cr-inline" method="get" style={{ marginBottom: 14 }}>
        <label className="cr-field"><span>Employee</span>
          <select name="employee" defaultValue={emp}><option value="">All</option>{people.map((u) => <option key={u._id.toHexString()} value={u._id.toHexString()}>{u.name}</option>)}</select>
        </label>
        <label className="cr-field"><span>Month</span><input type="month" name="month" defaultValue={month} /></label>
        <label className="cr-field"><span>Status</span>
          <select name="status" defaultValue={status ?? ""}><option value="">All</option>{Object.entries(LEAVE_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </label>
        <button className="cr-btn cr-btn-line" type="submit">Filter</button>
        {(emp || month || status) && <Link className="cr-muted" href="/crms/admin/leave">Clear</Link>}
      </form>
      <div className="cr-table-wrap">
        <table className="cr-table">
          <thead><tr><th>Employee</th><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Reason</th><th>Status</th><th>Decision</th></tr></thead>
          <tbody>
            {list.length ? list.map((l) => {
              const u = name.get(l.userId.toHexString());
              return (
                <tr key={l._id.toHexString()}>
                  <td>{u ? <Link href={`/crms/admin/employees/${u._id.toHexString()}?month=${l.start.slice(0, 7)}`}>{u.name}</Link> : "?"}</td>
                  <td>{LEAVE_TYPES[l.type]}</td><td>{shortDate(l.start)}</td><td>{shortDate(l.end)}</td><td>{l.days}</td>
                  <td className="cr-wrap">{l.reason}</td>
                  <td><LeaveTag s={l.status} label={LEAVE_STATUS[l.status]} /></td>
                  <td className="cr-wrap">
                    {l.status === "pending" ? (
                      <form action={decideLeaveAction} className="cr-inline">
                        <input type="hidden" name="id" value={l._id.toHexString()} /><input type="hidden" name="back" value={here} />
                        <input name="note" placeholder="Note (optional)" maxLength={300} style={{ width: 160 }} aria-label="Note" />
                        <button className="cr-btn" type="submit" name="decision" value="approve">Approve</button>
                        <button className="cr-btn cr-btn-line" type="submit" name="decision" value="reject">Reject</button>
                      </form>
                    ) : l.decidedAt ? <span className="cr-muted">{stampLabel(l.decidedAt)}{l.note ? ` · ${l.note}` : ""}</span> : l.cancelledAt ? <span className="cr-muted">Cancelled {stampLabel(l.cancelledAt)}</span> : null}
                  </td>
                </tr>
              );
            }) : <tr><td colSpan={8} className="cr-muted">No leave requests match.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
