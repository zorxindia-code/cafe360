import "server-only";
import { MongoClient, type Collection, type ObjectId } from "mongodb";

/**
 * CRMS storage: MongoDB, in its own database (cafe360_crms), never the SEO Studio's
 * cafe360_journal. Set CRMS_MONGODB_URI, ideally with a database user limited to cafe360_crms.
 * CRMS_DB_NAME is optional. Nothing is kept on the server's disk or in the browser.
 */
export type Role = "admin" | "employee";

export interface UserDoc {
  _id: ObjectId;
  role: Role;
  email: string;
  name: string;
  /** Employees only; unique */
  employeeId?: string;
  designation?: string;
  joiningDate: string;
  workDays: number[];
  shiftStart: string;
  shiftEnd: string;
  passwordHash: string;
  mustChangePassword: boolean;
  active: boolean;
  /** Raised on password change, reset or deactivation, which ends every open session. */
  sessionVersion: number;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

/** Where a check in or out was made. Only taken at that moment; manual corrections have none. */
/** Location and network address at the moment of a check-in or check-out only (shown to the admin for HR verification). */
export interface Punch { at: Date; lat: number | null; lng: number | null; accuracy: number | null; distance: number | null; ip?: string | null; /** The Super Admin's own check in or out, made without a location. */ noLocation?: boolean }

export interface AttendanceDoc {
  _id: ObjectId;
  userId: ObjectId;
  /** The Dubai date the shift started (an overnight shift stays on the day it began). */
  date: string;
  checkIn: Punch;
  checkOut: Punch | null;
  open: boolean;
  durationMin: number | null;
  corrections: { at: Date; by: string; reason: string; before: string; after: string }[];
  createdAt: Date;
}

export type LeaveType = "sick" | "casual" | "other";
export type LeaveStatus = "pending" | "approved" | "rejected" | "cancelled";
export interface LeaveDoc {
  _id: ObjectId;
  userId: ObjectId;
  type: LeaveType;
  start: string;
  end: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  createdAt: Date;
  decidedAt?: Date;
  decidedBy?: string;
  note?: string;
  cancelledAt?: Date;
}

export interface SettingDoc { _id: string; value: unknown; savedAt: Date; savedBy: string }
export interface AuditDoc { at: Date; actor: string; action: string; targetId?: ObjectId; detail: string }
export interface AttemptDoc { at: Date; email: string; ip: string; ok: boolean }

export const crmsConfigured = () => !!process.env.CRMS_MONGODB_URI?.trim();

type Handles = {
  users: Collection<UserDoc>; attendance: Collection<AttendanceDoc>; leave: Collection<LeaveDoc>;
  settings: Collection<SettingDoc>; audit: Collection<AuditDoc>; attempts: Collection<AttemptDoc>;
};
const g = globalThis as unknown as { __c360Crms?: Promise<Handles> };

async function connect(): Promise<Handles> {
  const uri = process.env.CRMS_MONGODB_URI?.trim();
  if (!uri) throw new Error("CRMS_MONGODB_URI is not set");
  const name = process.env.CRMS_DB_NAME?.trim() || "cafe360_crms";
  if (name === (process.env.JOURNAL_DB_NAME?.trim() || "cafe360_journal")) throw new Error("CRMS_DB_NAME must not be the SEO Studio database");
  const client = new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000, appName: "cafe360-crms" });
  await client.connect();
  const db = client.db(name);
  const h: Handles = {
    users: db.collection("users"), attendance: db.collection("attendance"), leave: db.collection("leave_requests"),
    settings: db.collection("settings"), audit: db.collection("audit_logs"), attempts: db.collection("login_attempts"),
  };
  await Promise.all([
    h.users.createIndex({ email: 1 }, { unique: true }),
    h.users.createIndex({ employeeId: 1 }, { unique: true, partialFilterExpression: { employeeId: { $type: "string" } } }),
    // One record per employee per day, and never two open check-ins at once
    h.attendance.createIndex({ userId: 1, date: 1 }, { unique: true }),
    h.attendance.createIndex({ userId: 1 }, { unique: true, partialFilterExpression: { open: true }, name: "one_open_per_user" }),
    h.attendance.createIndex({ date: 1 }),
    h.leave.createIndex({ userId: 1, start: 1 }),
    h.leave.createIndex({ status: 1, start: 1 }),
    h.audit.createIndex({ at: -1 }),
    h.audit.createIndex({ targetId: 1, at: -1 }),
    h.attempts.createIndex({ at: 1 }, { expireAfterSeconds: 24 * 60 * 60 }),
    h.attempts.createIndex({ email: 1, at: -1 }),
  ]);
  return h;
}

/** One connection per server process, reused across requests. */
export function crmsDb(): Promise<Handles> {
  if (!g.__c360Crms) g.__c360Crms = connect().catch((e) => { g.__c360Crms = undefined; throw e; });
  return g.__c360Crms;
}
