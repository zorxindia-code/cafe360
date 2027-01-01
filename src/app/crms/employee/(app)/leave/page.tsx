import type { Metadata } from "next";
import Flash from "@/components/crms/Flash";
import { LeaveTag } from "@/components/crms/Tag";
import { cancelLeaveAction, requestLeaveAction } from "@/app/crms/actions";
import { requireUser } from "@/lib/crms/auth";
import { LEAVE_STATUS, LEAVE_TYPES, leaveList } from "@/lib/crms/store";
import { shortDate } from "@/lib/crms/time";

export const metadata: Metadata = { title: "Leave" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const u = await requireUser("employee");
  const sp = await searchParams;
  const list = await leaveList({ userId: u._id });
  return (
    <>
      <Flash sp={sp} />
      <h1>Leave</h1>
      <section className="cr-card">
        <h2>Request leave</h2>
        <form action={requestLeaveAction} className="cr-form">
          <input type="hidden" name="back" value="/crms/employee/leave" />
          <div className="cr-form-grid">
            <label className="cr-field"><span>Leave type</span>
              <select name="type" required defaultValue="">
                <option value="" disabled>Choose…</option>
                {Object.entries(LEAVE_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className="cr-field"><span>Start date</span><input type="date" name="start" required /></label>
            <label className="cr-field"><span>End date</span><input type="date" name="end" required /></label>
          </div>
          <label className="cr-field"><span>Reason</span><textarea name="reason" required maxLength={500} /></label>
          <p className="cr-muted">The number of days is counted from your working days, without weekly offs and holidays.</p>
          <div><button className="cr-btn" type="submit">Send request</button></div>
        </form>
      </section>
      <h2>My requests</h2>
      <div className="cr-table-wrap">
        <table className="cr-table">
          <thead><tr><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Reason</th><th>Status</th><th>Note</th><th></th></tr></thead>
          <tbody>
            {list.length ? list.map((l) => (
              <tr key={l._id.toHexString()}>
                <td>{LEAVE_TYPES[l.type]}</td><td>{shortDate(l.start)}</td><td>{shortDate(l.end)}</td><td>{l.days}</td>
                <td className="cr-wrap">{l.reason}</td><td><LeaveTag s={l.status} label={LEAVE_STATUS[l.status]} /></td><td className="cr-wrap">{l.note ?? ""}</td>
                <td>{l.status === "pending" && (
                  <form action={cancelLeaveAction}><input type="hidden" name="id" value={l._id.toHexString()} /><input type="hidden" name="back" value="/crms/employee/leave" /><button className="cr-link" type="submit">Cancel</button></form>
                )}</td>
              </tr>
            )) : <tr><td colSpan={8} className="cr-muted">No leave requests yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
