import Shell from "./Shell";
import PasswordForm from "./PasswordForm";
import { requireUser } from "@/lib/crms/auth";
import type { Role } from "@/lib/crms/db";
import { NEW_MIN } from "@/lib/crms/password";

/** Change password, for either role (each has its own page in its own area, where its session cookie is sent). */
export default async function PasswordPage({ role }: { role: Role }) {
  const u = await requireUser(role, { allowTemporary: true });
  const body = (
    <div style={{ maxWidth: 420 }}>
      <h1>Change password</h1>
      {u.mustChangePassword && <p className="cr-msg cr-msg-warn" role="status">You are using a temporary password. Choose your own password to continue.</p>}
      <PasswordForm role={role} min={NEW_MIN} />
    </div>
  );
  return u.mustChangePassword ? <main className="cr-center">{body}</main> : <Shell u={u}>{body}</Shell>;
}
