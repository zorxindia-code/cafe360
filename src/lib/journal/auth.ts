import "server-only";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { EncryptJWT, jwtDecrypt } from "jose";
import { journalConfigured, journalDb } from "./db";
import { PASSWORD_HASH_RE, verifyPassword } from "./password";

/**
 * Who may use the studio, from the environment (nothing about accounts is stored in the code):
 *   JOURNAL_ADMIN_USERS     email:role:hash, comma-separated. Roles (lib/journal/roles.ts):
 *                           editor, seo and admin. "publisher" (the earlier name) means seo.
 *   JOURNAL_SESSION_SECRET  at least 32 random characters; a different value per environment.
 * The session is an encrypted cookie (JWE) that lasts 8 hours. Every request checks it against the
 * current user list, so removing someone ends their access at the next deploy.
 */
import { ROLE_RANK, parseRole, type Role } from "./roles";
export type { Role } from "./roles";
export type User = { email: string; role: Role };

export const SESSION_COOKIE = "c360_studio";
const MAX_AGE_S = 8 * 60 * 60;

type Account = User & { hash: string };
function accounts(): Account[] {
  return (process.env.JOURNAL_ADMIN_USERS ?? "").split(",").map((s) => s.trim()).filter(Boolean).flatMap((entry) => {
    const [email, roleRaw, ...rest] = entry.split(":");
    const hash = rest.join(":");
    const role = parseRole(roleRaw);
    if (!email || !role || !PASSWORD_HASH_RE.test(hash)) return [];
    return [{ email: email.toLowerCase(), role, hash }];
  });
}

const secret = () => {
  const s = process.env.JOURNAL_SESSION_SECRET ?? "";
  return s.length >= 32 ? s : null;
};
const key = (s: string) => new Uint8Array(createHash("sha256").update(`c360-studio-session:${s}`).digest());

/** What is missing before anyone can sign in (shown on the sign-in page, without values). */
export function setupMissing(): string[] {
  const out: string[] = [];
  if (!journalConfigured()) out.push("JOURNAL_MONGODB_URI");
  if (!accounts().length) out.push("JOURNAL_ADMIN_USERS");
  if (!secret()) out.push("JOURNAL_SESSION_SECRET");
  return out;
}

export async function currentUser(): Promise<User | null> {
  const s = secret();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!s || !token) return null;
  try {
    const { payload } = await jwtDecrypt(token, key(s), { audience: "studio" });
    const a = accounts().find((x) => x.email === payload.email);
    return a ? { email: a.email, role: a.role } : null;
  } catch {
    return null;
  }
}

export class ForbiddenError extends Error {
  constructor() { super("Your role cannot do this"); }
}

/** For pages and actions: the signed-in user with at least this role, or off to the sign-in page. */
export async function requireUser(role: Role = "editor"): Promise<User> {
  const u = await currentUser();
  if (!u) redirect("/studio/login");
  if (ROLE_RANK[u.role] < ROLE_RANK[role]) throw new ForbiddenError();
  return u;
}

const WINDOW_MS = 15 * 60 * 1000;
const memory = new Map<string, number[]>(); // fallback when the database is not reachable

async function failures(email: string): Promise<number> {
  const since = new Date(Date.now() - WINDOW_MS);
  try {
    const { log } = await journalDb();
    return await log.countDocuments({ actor: email, action: "sign-in", ok: false, at: { $gte: since } });
  } catch {
    return (memory.get(email) ?? []).filter((t) => t >= since.getTime()).length;
  }
}
async function record(email: string, ok: boolean) {
  try {
    const { log } = await journalDb();
    await log.insertOne({ at: new Date(), actor: email, action: "sign-in", target: null, ok });
  } catch {
    if (!ok) memory.set(email, [...(memory.get(email) ?? []), Date.now()]);
  }
}

/** Five wrong passwords for an address within 15 minutes lock it for 15 minutes. */
export async function signIn(emailRaw: string, password: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const s = secret();
  if (!s || !accounts().length) return { ok: false, message: "Sign-in is not set up yet." };
  const email = emailRaw.trim().toLowerCase().slice(0, 200);
  if ((await failures(email)) >= 5) return { ok: false, message: "Too many attempts. Try again in 15 minutes." };
  const account = accounts().find((a) => a.email === email);
  const ok = await verifyPassword(password.slice(0, 500), account?.hash);
  await record(email, ok);
  if (!ok || !account) return { ok: false, message: "Wrong email or password." };
  const token = await new EncryptJWT({ email: account.email }).setProtectedHeader({ alg: "dir", enc: "A256GCM" }).setIssuedAt().setExpirationTime(`${MAX_AGE_S}s`).setAudience("studio").encrypt(key(s));
  (await cookies()).set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: MAX_AGE_S });
  return { ok: true };
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
}
