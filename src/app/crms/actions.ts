"use server";
import { redirect } from "next/navigation";
import { changePassword, clientIp, home, loginPath, requireUser, signIn, signOut } from "@/lib/crms/auth";
import type { Role } from "@/lib/crms/db";
import * as store from "@/lib/crms/store";

/**
 * Everything the CRMS changes goes through these actions. Each one checks the session and the role
 * on the server and validates its input; the store records the audit log. Forms come back to their
 * page with ?ok= or ?err= for the message.
 */
const MSG_MAX = 300;
function back(form: FormData, fallback: string) {
  const b = String(form.get("back") ?? "");
  return b.startsWith("/crms/") && !b.startsWith("//") ? b : fallback;
}
function go(path: string, key: "ok" | "err", msg: string): never {
  const u = new URL(path, "http://x");
  u.searchParams.delete("ok");
  u.searchParams.delete("err");
  u.searchParams.set(key, msg.slice(0, MSG_MAX));
  redirect(`${u.pathname}${u.search}`);
}
async function run(form: FormData, fallback: string, ok: string, fn: () => Promise<unknown>): Promise<never> {
  const to = back(form, fallback);
  try {
    await fn();
  } catch (e) {
    if (e instanceof store.CrmsError) go(to, "err", e.message);
    throw e;
  }
  go(to, "ok", ok);
}
const s = (form: FormData, k: string, max = 500) => String(form.get(k) ?? "").trim().slice(0, max);

// ---------------------------------------------------------------- sign-in

const asRole = (role: unknown): Role => (role === "admin" ? "admin" : "employee");

export async function signInAction(roleRaw: Role, _prev: string | null, form: FormData): Promise<string | null> {
  const role = asRole(roleRaw);
  const err = await signIn(role, s(form, "email", 200), String(form.get("password") ?? ""));
  if (err) return err;
  redirect(home(role));
}
/** Signs out this role only; a session of the other role on the same browser stays. */
export async function signOutAction(roleRaw: Role) {
  const role = asRole(roleRaw);
  await signOut(role);
  redirect(loginPath(role));
}
/** On success the form loads the dashboard afresh: a client-side redirect could replay the browser's remembered "change your password first" redirect. */
export async function changePasswordAction(roleRaw: Role, _prev: { error?: string; to?: string } | null, form: FormData): Promise<{ error?: string; to?: string }> {
  const u = await requireUser(asRole(roleRaw), { allowTemporary: true });
  const err = await changePassword(u, String(form.get("current") ?? ""), String(form.get("next") ?? ""), String(form.get("confirm") ?? ""));
  return err ? { error: err } : { to: `${home(u.role)}?ok=${encodeURIComponent("Password changed.")}` };
}

// ---------------------------------------------------------------- employee

export async function punchAction(kind: "in" | "out", reading: unknown): Promise<store.PunchResult> {
  const u = await requireUser("employee");
  const ip = await clientIp();
  return kind === "in" ? store.checkIn(u, reading, ip) : store.checkOut(u, reading, ip);
}
/** The Super Admin's own check in or out; no location is asked for. */
export async function adminPunchAction(kind: "in" | "out"): Promise<store.PunchResult> {
  const u = await requireUser("admin");
  const ip = await clientIp();
  return kind === "in" ? store.adminCheckIn(u, ip) : store.adminCheckOut(u, ip);
}
export async function requestLeaveAction(form: FormData) {
  const u = await requireUser("employee");
  const to = back(form, "/crms/employee/leave");
  let days: number;
  try {
    days = await store.requestLeave(u, form);
  } catch (e) {
    if (e instanceof store.CrmsError) go(to, "err", e.message);
    throw e;
  }
  go(to, "ok", `Leave request sent: ${days} working day${days === 1 ? "" : "s"}, pending approval.`);
}
export async function cancelLeaveAction(form: FormData) {
  const u = await requireUser("employee");
  await run(form, "/crms/employee/leave", "Request cancelled.", () => store.cancelLeave(u, s(form, "id", 40)));
}

// ---------------------------------------------------------------- super admin

export async function createEmployeeAction(form: FormData) {
  const a = await requireUser("admin");
  let id: string;
  try {
    id = (await store.createEmployee(a, store.parseEmployee(form), String(form.get("password") ?? ""))).toHexString();
  } catch (e) {
    if (e instanceof store.CrmsError) go(back(form, "/crms/admin/employees"), "err", e.message);
    throw e;
  }
  go(`/crms/admin/employees/${id}`, "ok", "Employee created. They must change the temporary password at first sign-in.");
}
export async function updateEmployeeAction(form: FormData) {
  const a = await requireUser("admin");
  await run(form, "/crms/admin/employees", "Details saved.", () => store.updateEmployee(a, s(form, "id", 40), store.parseEmployee(form)));
}
export async function resetPasswordAction(form: FormData) {
  const a = await requireUser("admin");
  await run(form, "/crms/admin/employees", "Password reset. The employee must change it at next sign-in.", () => store.resetPassword(a, s(form, "id", 40), String(form.get("password") ?? "")));
}
export async function setActiveAction(form: FormData) {
  const a = await requireUser("admin");
  const active = s(form, "active", 5) === "true";
  await run(form, "/crms/admin/employees", active ? "Account activated." : "Account deactivated. Records are kept.", () => store.setActive(a, s(form, "id", 40), active));
}
export async function correctAttendanceAction(form: FormData) {
  const a = await requireUser("admin");
  const remove = s(form, "remove", 5) === "true";
  await run(form, "/crms/admin/attendance", remove ? "Record removed." : "Attendance corrected.", () =>
    store.correctAttendance(a, s(form, "id", 40), s(form, "date", 10), s(form, "in", 5), s(form, "out", 5), s(form, "reason", 300), remove));
}
export async function decideLeaveAction(form: FormData) {
  const a = await requireUser("admin");
  const approve = s(form, "decision", 10) === "approve";
  await run(form, "/crms/admin/leave", approve ? "Leave approved." : "Leave rejected.", () => store.decideLeave(a, s(form, "id", 40), approve, s(form, "note", 300)));
}
export async function saveOfficeAction(form: FormData) {
  const a = await requireUser("admin");
  await run(form, "/crms/admin/settings", "Office location saved.", () => store.saveOffice(a, form));
}
export async function holidayAction(form: FormData) {
  const a = await requireUser("admin");
  const remove = s(form, "remove", 5) === "true";
  await run(form, "/crms/admin/settings", remove ? "Holiday removed." : "Holiday added.", () => store.setHoliday(a, s(form, "date", 10), s(form, "name", 80), remove));
}
