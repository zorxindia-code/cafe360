import Nav from "./Nav";
import type { UserDoc } from "@/lib/crms/db";
import { signOutAction } from "@/app/crms/actions";

const ADMIN: [string, string][] = [["/crms/admin/dashboard", "Dashboard"], ["/crms/admin/my-attendance", "My attendance"], ["/crms/admin/attendance", "Attendance"], ["/crms/admin/employees", "Employees"], ["/crms/admin/leave", "Leave"], ["/crms/admin/settings", "Settings"], ["/crms/admin/audit", "Audit log"], ["/crms/admin/password", "Change password"]];
const EMPLOYEE: [string, string][] = [["/crms/employee/dashboard", "Dashboard"], ["/crms/employee/leave", "Leave"], ["/crms/employee/password", "Change password"]];

export default function Shell({ u, children }: { u: UserDoc; children: React.ReactNode }) {
  return (
    <>
      <header className="cr-bar"><span className="cr-brand">CAFE360<span>CRMS</span></span></header>
      <div className="cr-shell">
        <aside className="cr-side">
          <nav aria-label="CRMS"><Nav links={u.role === "admin" ? ADMIN : EMPLOYEE} /></nav>
          <form action={signOutAction.bind(null, u.role)} className="cr-who">
            <strong>{u.name}</strong>
            <span>{u.role === "admin" ? "Super Admin" : u.designation}</span>
            <button type="submit" className="cr-link" style={{ justifySelf: "start" }}>Sign out</button>
          </form>
        </aside>
        <main className="cr-main">{children}</main>
      </div>
    </>
  );
}
