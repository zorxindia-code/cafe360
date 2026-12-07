"use client";
import { useActionState } from "react";
import { signInAction } from "@/app/studio/actions";

export default function LoginForm() {
  const [error, action, pending] = useActionState(signInAction, null);
  return (
    <form action={action} className="sd-form">
      <label className="sd-field"><span>Email</span><input name="email" type="email" autoComplete="username" required /></label>
      <label className="sd-field"><span>Password</span><input name="password" type="password" autoComplete="current-password" required minLength={12} /></label>
      {error && <p className="sd-error" role="alert">{error}</p>}
      <button className="sd-btn" type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
