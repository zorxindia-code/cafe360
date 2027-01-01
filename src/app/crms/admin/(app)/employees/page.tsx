import type { Metadata } from "next";
import Link from "next/link";
import EmployeeFields from "@/components/crms/EmployeeFields";
import Flash from "@/components/crms/Flash";
import { createEmployeeAction } from "@/app/crms/actions";
import { requireUser } from "@/lib/crms/auth";
import { TEMP_MIN } from "@/lib/crms/password";
import { employees } from "@/lib/crms/store";
import { WEEKDAYS, shortDate } from "@/lib/crms/time";

export const metadata: Metadata = { title: "Employees" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireUser("admin");
  const sp = await searchParams;
  const list = await employees();
  return (
    <>
      <Flash sp={sp} />
      <h1>Employees</h1>
      <div className="cr-table-wrap" style={{ marginBottom: 18 }}>
        <table className="cr-table">
          <thead><tr><th>Name</th><th>ID</th><th>Designation</th><th>Email</th><th>Joined</th><th>Working days</th><th>Account</th></tr></thead>
          <tbody>
            {list.length ? list.map((u) => (
              <tr key={u._id.toHexString()}>
                <td><Link href={`/crms/admin/employees/${u._id.toHexString()}`}>{u.name}</Link></td>
                <td>{u.employeeId}</td><td>{u.designation}</td><td>{u.email}</td><td>{shortDate(u.joiningDate)}</td>
                <td>{u.workDays.map((d) => WEEKDAYS[d]).join(" ")}</td>
                <td>{u.active ? <span className="cr-tag cr-tag-ok">Active</span> : <span className="cr-tag cr-tag-bad">Deactivated</span>}{u.mustChangePassword && <span className="cr-muted"> · temp password</span>}</td>
              </tr>
            )) : <tr><td colSpan={7} className="cr-muted">No employees yet. Create the first one below.</td></tr>}
          </tbody>
        </table>
      </div>
      <section className="cr-card">
        <h2>New employee</h2>
        <form action={createEmployeeAction} className="cr-form">
          <input type="hidden" name="back" value="/crms/admin/employees" />
          <EmployeeFields />
          <label className="cr-field" style={{ maxWidth: 320 }}><span>Temporary password (at least {TEMP_MIN} characters)</span><input name="password" type="text" autoComplete="off" required minLength={TEMP_MIN} /></label>
          <p className="cr-muted">Give the temporary password to the employee in person. They must choose their own at first sign-in.</p>
          <div><button className="cr-btn" type="submit">Create employee</button></div>
        </form>
      </section>
    </>
  );
}
