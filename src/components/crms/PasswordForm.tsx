"use client";
import { useState } from "react";
import { changePasswordAction } from "@/app/crms/actions";

export default function PasswordForm({ role, min }: { role: "admin" | "employee"; min: number }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  // Awaited here rather than through form state: the page re-renders (and this form remounts) once
  // the new session cookie is set, and the dashboard must then load afresh (see changePasswordAction).
  async function submit(form: FormData) {
    setPending(true);
    const r = await changePasswordAction(role, null, form);
    if (r.to) return window.location.assign(r.to);
    setError(r.error ?? null);
    setPending(false);
  }
  return (
    <form action={submit} className="cr-form">
      <label className="cr-field"><span>Current password</span><input name="current" type="password" autoComplete="current-password" required /></label>
      <label className="cr-field"><span>New password (at least {min} characters)</span><input name="next" type="password" autoComplete="new-password" minLength={min} required /></label>
      <label className="cr-field"><span>Confirm new password</span><input name="confirm" type="password" autoComplete="new-password" minLength={min} required /></label>
      {error && <p className="cr-msg cr-msg-err" role="alert">{error}</p>}
      <button className="cr-btn" type="submit" disabled={pending}>{pending ? "Saving…" : "Change password"}</button>
    </form>
  );
}
