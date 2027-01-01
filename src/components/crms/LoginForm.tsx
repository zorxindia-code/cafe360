"use client";
import { useActionState } from "react";
import { signInAction } from "@/app/crms/actions";

export default function LoginForm({ role }: { role: "admin" | "employee" }) {
  const [error, action, pending] = useActionState(signInAction.bind(null, role), null);
  return (
    <form action={action} className="cr-form">
      <label className="cr-field"><span>Email</span><input name="email" type="email" autoComplete="username" required /></label>
      <label className="cr-field"><span>Password</span><input name="password" type="password" autoComplete="current-password" required /></label>
      {error && <p className="cr-msg cr-msg-err" role="alert">{error}</p>}
      <button className="cr-btn" type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
