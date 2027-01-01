import type { Metadata } from "next";
import Shell from "@/components/crms/Shell";
import PasswordForm from "@/components/crms/PasswordForm";
import { requireUser } from "@/lib/crms/auth";
import { NEW_MIN } from "@/lib/crms/password";

export const metadata: Metadata = { title: "Change password" };

export default async function Page() {
  const u = await requireUser(undefined, { allowTemporary: true });
  const body = (
    <div style={{ maxWidth: 420 }}>
      <h1>Change password</h1>
      {u.mustChangePassword && <p className="cr-msg cr-msg-warn" role="status">You are using a temporary password. Choose your own password to continue.</p>}
      <PasswordForm min={NEW_MIN} />
    </div>
  );
  return u.mustChangePassword ? <main className="cr-center">{body}</main> : <Shell u={u}>{body}</Shell>;
}
