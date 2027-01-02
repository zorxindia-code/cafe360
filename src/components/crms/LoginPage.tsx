import { redirect } from "next/navigation";
import Link from "next/link";
import { currentUser, home, passwordPath, setupMissing } from "@/lib/crms/auth";
import LoginForm from "./LoginForm";

export default async function LoginPage({ role }: { role: "admin" | "employee" }) {
  const u = await currentUser(role);
  if (u) redirect(u.mustChangePassword ? passwordPath(role) : home(role));
  const missing = setupMissing();
  return (
    <main className="cr-center">
      <p className="cr-brand">CAFE360<span>CRMS</span></p>
      <h1>{role === "admin" ? "Admin login" : "Employee login"}</h1>
      <p className="cr-muted">{role === "admin" ? "For the Super Admin." : "Check in, check out and request leave."}</p>
      {missing.length > 0 && <p className="cr-msg cr-msg-warn" role="status"><strong>Setup needed.</strong> Missing on this server: {missing.join(", ")}.</p>}
      <LoginForm role={role} />
      <p className="cr-muted" style={{ marginTop: 16 }}><Link href="/crms">← Staff portal</Link> · Forgot your password? Ask the administrator to reset it.</p>
    </main>
  );
}
