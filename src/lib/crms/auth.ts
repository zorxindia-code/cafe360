import "server-only";
import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { EncryptJWT, jwtDecrypt } from "jose";
import { ObjectId } from "mongodb";
import { crmsConfigured, crmsDb, type Role, type UserDoc } from "./db";
import { NEW_MIN, hashPassword, verifyPassword } from "./password";

/**
 * CRMS sign-in, separate from the SEO Studio's: its own cookies, secret and accounts (in the CRMS
 * database). The session is an encrypted, HTTP-only cookie that lasts 12 hours. Every request
 * checks it against the account, so a deactivated account or a changed or reset password ends
 * the session at once.
 *
 * Each role has its own cookie, sent only to its own area (/crms/admin or /crms/employee), so an
 * admin and an employee can be signed in on one browser without replacing or signing out each other.
 */
const COOKIE: Record<Role, string> = { admin: "c360_crms_admin", employee: "c360_crms_employee" };
const LEGACY_COOKIE = "c360_crms";
const area = (role: Role) => `/crms/${role}`;
const MAX_AGE_S = 12 * 60 * 60;
const WINDOW_MS = 15 * 60 * 1000;

const secret = () => {
  const s = process.env.CRMS_SESSION_SECRET ?? "";
  return s.length >= 32 ? s : null;
};
const key = (s: string) => new Uint8Array(createHash("sha256").update(`c360-crms-session:${s}`).digest());

/** What is missing before anyone can sign in (names only, never values). */
export function setupMissing(): string[] {
  const out: string[] = [];
  if (!crmsConfigured()) out.push("CRMS_MONGODB_URI");
  if (!secret()) out.push("CRMS_SESSION_SECRET");
  return out;
}

export const home = (role: Role) => (role === "admin" ? "/crms/admin/dashboard" : "/crms/employee/dashboard");
export const loginPath = (role: Role) => `${area(role)}/login`;
export const passwordPath = (role: Role) => `${area(role)}/password`;

/** The signed-in user of this role, from that role's own cookie. */
export async function currentUser(role: Role): Promise<UserDoc | null> {
  const s = secret();
  const token = (await cookies()).get(COOKIE[role])?.value;
  if (!s || !token || !crmsConfigured()) return null;
  try {
    const { payload } = await jwtDecrypt(token, key(s), { audience: "crms" });
    if (typeof payload.sub !== "string" || !ObjectId.isValid(payload.sub)) return null;
    const { users } = await crmsDb();
    const u = await users.findOne({ _id: new ObjectId(payload.sub) });
    return u && u.active && u.role === role && u.sessionVersion === payload.v ? u : null;
  } catch {
    return null;
  }
}

/**
 * For every private page and action: the signed-in user of this role, or back to sign-in. A user
 * who still has a temporary password is sent to change it first.
 */
export async function requireUser(role: Role, opts: { allowTemporary?: boolean } = {}): Promise<UserDoc> {
  const u = await currentUser(role);
  if (!u) redirect(loginPath(role));
  if (u.mustChangePassword && !opts.allowTemporary) redirect(passwordPath(role));
  return u;
}

async function issue(u: Pick<UserDoc, "_id" | "role" | "sessionVersion">) {
  const s = secret();
  if (!s) throw new Error("CRMS_SESSION_SECRET is not set");
  const token = await new EncryptJWT({ v: u.sessionVersion }).setProtectedHeader({ alg: "dir", enc: "A256GCM" }).setSubject(u._id.toHexString()).setIssuedAt().setExpirationTime(`${MAX_AGE_S}s`).setAudience("crms").encrypt(key(s));
  const jar = await cookies();
  jar.set(COOKIE[u.role], token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: area(u.role), maxAge: MAX_AGE_S });
  // the earlier shared cookie (one session for both roles) is no longer read
  if (jar.get(LEGACY_COOKIE)) jar.delete({ name: LEGACY_COOKIE, path: "/crms" });
}

export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "").trim().slice(0, 64) || "unknown";
}

/** Five wrong passwords for an address, or twenty from one network, within 15 minutes lock sign-in for 15 minutes. */
export async function signIn(role: Role, emailRaw: string, password: string): Promise<string | null> {
  if (setupMissing().length) return "Sign-in is not set up yet.";
  const email = emailRaw.trim().toLowerCase().slice(0, 200);
  const ip = await clientIp();
  const { users, attempts, audit } = await crmsDb();
  const since = new Date(Date.now() - WINDOW_MS);
  const [byEmail, byIp] = await Promise.all([
    attempts.countDocuments({ email, ok: false, at: { $gte: since } }),
    attempts.countDocuments({ ip, ok: false, at: { $gte: since } }),
  ]);
  if (byEmail >= 5 || byIp >= 20) return "Too many attempts. Try again in 15 minutes.";
  const u = await users.findOne({ email });
  const ok = (await verifyPassword(password.slice(0, 500), u?.passwordHash)) && !!u && u.role === role;
  await attempts.insertOne({ at: new Date(), email, ip, ok });
  if (!ok || !u) return "Wrong email or password.";
  if (!u.active) return "This account is deactivated. Please contact the administrator.";
  await users.updateOne({ _id: u._id }, { $set: { lastLoginAt: new Date() } });
  await audit.insertOne({ at: new Date(), actor: u.email, action: "sign-in", targetId: u._id, detail: role });
  await issue(u);
  return null;
}

/** Ends this role's session only. */
export async function signOut(role: Role) {
  (await cookies()).delete({ name: COOKIE[role], path: area(role) });
}

/** Both roles. Ends the user's other sessions and keeps this one. */
export async function changePassword(u: UserDoc, current: string, next: string, confirm: string): Promise<string | null> {
  if (next !== confirm) return "The new passwords do not match.";
  if (next.length < NEW_MIN || next.length > 200) return `Choose a new password of at least ${NEW_MIN} characters.`;
  if (next === current) return "The new password must be different from the current one.";
  if (!(await verifyPassword(current.slice(0, 500), u.passwordHash))) return "The current password is wrong.";
  const { users, audit } = await crmsDb();
  const passwordHash = await hashPassword(next);
  const r = await users.findOneAndUpdate({ _id: u._id, sessionVersion: u.sessionVersion }, { $set: { passwordHash, mustChangePassword: false, updatedAt: new Date() }, $inc: { sessionVersion: 1 } }, { returnDocument: "after" });
  if (!r) return "Your session changed. Please sign in again.";
  await audit.insertOne({ at: new Date(), actor: u.email, action: "password-change", targetId: u._id, detail: "Own password changed" });
  await issue(r);
  return null;
}
