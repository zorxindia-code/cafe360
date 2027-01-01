import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Staff portal" };

export default function Page() {
  return (
    <main className="cr-center">
      <p className="cr-brand">CAFE360<span>CRMS</span></p>
      <h1>Staff portal</h1>
      <p className="cr-muted">Attendance and leave for the CAFE360 team.</p>
      <div className="cr-form" style={{ marginTop: 18 }}>
        <Link className="cr-btn" href="/crms/employee/login">Employee login</Link>
        <Link className="cr-btn cr-btn-line" href="/crms/admin/login">Admin login</Link>
      </div>
    </main>
  );
}
