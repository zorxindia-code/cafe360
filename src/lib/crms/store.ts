import "server-only";
import { ObjectId, MongoServerError } from "mongodb";
import { crmsDb, type AttendanceDoc, type LeaveDoc, type LeaveStatus, type LeaveType, type Punch, type UserDoc } from "./db";
import { DEFAULT_OFFICE, checkReading, type Office } from "./geo";
import { TEMP_MIN, hashPassword } from "./password";
import { DEFAULT_SCHEDULE, dayStatus, leaveDays, type DayStatus } from "./status";
import { addDays, at, dateKey, isDate, isMonth, isTime, minutesBetween, monthDates, timeLabel } from "./time";

/** A problem the user can fix; its message is shown to them. */
export class CrmsError extends Error {}
const fail = (m: string): never => { throw new CrmsError(m); };
const dup = (e: unknown) => e instanceof MongoServerError && e.code === 11000;
const oid = (id: string) => (ObjectId.isValid(id) ? new ObjectId(id) : fail("Not found."));
const text = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);

export async function audit(actor: UserDoc, action: string, detail: string, targetId?: ObjectId) {
  const { audit } = await crmsDb();
  await audit.insertOne({ at: new Date(), actor: actor.email, action, targetId, detail });
}

// ---------------------------------------------------------------- settings

export async function getOffice(): Promise<Office> {
  const { settings } = await crmsDb();
  const s = await settings.findOne({ _id: "office" });
  return { ...DEFAULT_OFFICE, ...((s?.value as Partial<Office>) ?? {}) };
}

export async function saveOffice(admin: UserDoc, form: FormData) {
  const num = (k: string) => Number(text(form.get(k), 30));
  const v: Office = { lat: num("lat"), lng: num("lng"), radius: Math.round(num("radius")), maxAccuracy: Math.round(num("maxAccuracy")), address: text(form.get("address"), 200) };
  if (!(v.lat >= -90 && v.lat <= 90) || !(v.lng >= -180 && v.lng <= 180) || (!v.lat && !v.lng)) fail("Enter valid coordinates (decimal degrees).");
  if (!(v.radius >= 50 && v.radius <= 5000)) fail("The radius must be between 50 and 5,000 metres.");
  if (!(v.maxAccuracy >= 10 && v.maxAccuracy <= 500)) fail("The accuracy limit must be between 10 and 500 metres.");
  const { settings } = await crmsDb();
  await settings.updateOne({ _id: "office" }, { $set: { value: v, savedAt: new Date(), savedBy: admin.email } }, { upsert: true });
  await audit(admin, "office-update", `${v.lat}, ${v.lng}, radius ${v.radius} m, accuracy ±${v.maxAccuracy} m`);
}

export type Holiday = { date: string; name: string };
export async function getHolidays(): Promise<Holiday[]> {
  const { settings } = await crmsDb();
  const s = await settings.findOne({ _id: "holidays" });
  return ((s?.value as Holiday[]) ?? []).slice().sort((a, b) => a.date.localeCompare(b.date));
}
export async function setHoliday(admin: UserDoc, date: string, name: string, remove: boolean) {
  if (!isDate(date)) fail("Choose a date.");
  if (!remove && !name) fail("Give the holiday a name.");
  const list = (await getHolidays()).filter((h) => h.date !== date);
  if (!remove) list.push({ date, name });
  const { settings } = await crmsDb();
  await settings.updateOne({ _id: "holidays" }, { $set: { value: list, savedAt: new Date(), savedBy: admin.email } }, { upsert: true });
  await audit(admin, remove ? "holiday-remove" : "holiday-add", `${date}${remove ? "" : ` ${name}`}`);
}

// ---------------------------------------------------------------- employees

export type EmployeeFields = Pick<UserDoc, "name" | "email" | "employeeId" | "designation" | "joiningDate" | "workDays" | "shiftStart" | "shiftEnd">;

export function parseEmployee(form: FormData): EmployeeFields {
  const f: EmployeeFields = {
    name: text(form.get("name"), 100),
    email: text(form.get("email"), 200).toLowerCase(),
    employeeId: text(form.get("employeeId"), 20).toUpperCase(),
    designation: text(form.get("designation"), 80),
    joiningDate: text(form.get("joiningDate"), 10),
    workDays: [...new Set(form.getAll("workDays").map(Number))].filter((d) => Number.isInteger(d) && d >= 0 && d <= 6).sort(),
    shiftStart: text(form.get("shiftStart"), 5) || DEFAULT_SCHEDULE.shiftStart,
    shiftEnd: text(form.get("shiftEnd"), 5) || DEFAULT_SCHEDULE.shiftEnd,
  };
  if (f.name.length < 2) fail("Enter the employee's full name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) fail("Enter a valid email address.");
  if (!/^[A-Z0-9_-]{1,20}$/.test(f.employeeId ?? "")) fail("The employee ID may use letters, numbers, - and _ (up to 20).");
  if (!f.designation) fail("Enter the designation.");
  if (!isDate(f.joiningDate)) fail("Enter the joining date.");
  if (!f.workDays.length) fail("Choose at least one working day.");
  if (!isTime(f.shiftStart) || !isTime(f.shiftEnd) || f.shiftStart === f.shiftEnd) fail("Enter the shift start and end times.");
  return f;
}

const checkTemp = (p: string) => (p.length >= TEMP_MIN && p.length <= 200 ? p : fail(`The temporary password needs at least ${TEMP_MIN} characters.`));

export async function createEmployee(admin: UserDoc, f: EmployeeFields, temp: string): Promise<ObjectId> {
  const { users } = await crmsDb();
  const now = new Date();
  try {
    const r = await users.insertOne({ _id: new ObjectId(), role: "employee", ...f, passwordHash: await hashPassword(checkTemp(temp)), mustChangePassword: true, active: true, sessionVersion: 1, createdAt: now, updatedAt: now });
    await audit(admin, "employee-create", `${f.name} (${f.employeeId})`, r.insertedId);
    return r.insertedId;
  } catch (e) {
    if (dup(e)) fail("That email address or employee ID is already used.");
    throw e;
  }
}

export async function employee(id: string): Promise<UserDoc | null> {
  const { users } = await crmsDb();
  return users.findOne({ _id: oid(id), role: "employee" });
}
export async function employees(opts: { activeOnly?: boolean } = {}): Promise<UserDoc[]> {
  const { users } = await crmsDb();
  return users.find({ role: "employee", ...(opts.activeOnly ? { active: true } : {}) }).sort({ name: 1 }).toArray();
}

export async function updateEmployee(admin: UserDoc, id: string, f: EmployeeFields) {
  const { users } = await crmsDb();
  try {
    const r = await users.updateOne({ _id: oid(id), role: "employee" }, { $set: { ...f, updatedAt: new Date() } });
    if (!r.matchedCount) fail("Not found.");
  } catch (e) {
    if (dup(e)) fail("That email address or employee ID is already used.");
    throw e;
  }
  await audit(admin, "employee-update", `${f.name} (${f.employeeId})`, new ObjectId(id));
}

export async function resetPassword(admin: UserDoc, id: string, temp: string) {
  const { users } = await crmsDb();
  const r = await users.findOneAndUpdate({ _id: oid(id), role: "employee" }, { $set: { passwordHash: await hashPassword(checkTemp(temp)), mustChangePassword: true, updatedAt: new Date() }, $inc: { sessionVersion: 1 } });
  if (!r) fail("Not found.");
  await audit(admin, "password-reset", `${r!.name} (${r!.employeeId})`, r!._id);
}

export async function setActive(admin: UserDoc, id: string, active: boolean) {
  const { users } = await crmsDb();
  const r = await users.findOneAndUpdate({ _id: oid(id), role: "employee" }, { $set: { active, updatedAt: new Date() }, $inc: { sessionVersion: 1 } });
  if (!r) fail("Not found.");
  await audit(admin, active ? "employee-activate" : "employee-deactivate", `${r!.name} (${r!.employeeId})`, r!._id);
}

// ---------------------------------------------------------------- attendance

type Place = { lat: number; lng: number; accuracy: number; distance: number } | null;
/** A place of null is the Super Admin's own check in or out, which asks for no location. */
const punch = (at: Date, c: Place, ip: string): Punch =>
  c ? { at, lat: c.lat, lng: c.lng, accuracy: c.accuracy, distance: c.distance, ip } : { at, lat: null, lng: null, accuracy: null, distance: null, ip, noLocation: true };
export type PunchResult = { ok: boolean; message: string; distance?: number };

async function approvedLeaveOn(userId: ObjectId, date: string) {
  const { leave } = await crmsDb();
  return leave.findOne({ userId, status: "approved", start: { $lte: date }, end: { $gte: date } });
}

export async function openRecord(userId: ObjectId) {
  const { attendance } = await crmsDb();
  return attendance.findOne({ userId, open: true });
}

/** The server's clock decides the time and the date; the browser only supplies the location. */
export async function checkIn(u: UserDoc, reading: unknown, ip: string): Promise<PunchResult> {
  const c = checkReading(reading, await getOffice());
  if (!c.ok) return c.distance == null ? { ok: false, message: c.message } : { ok: false, message: c.message, distance: c.distance };
  return punchIn(u, c, ip);
}
export async function checkOut(u: UserDoc, reading: unknown, ip: string): Promise<PunchResult> {
  const c = checkReading(reading, await getOffice());
  if (!c.ok) return c.distance == null ? { ok: false, message: c.message } : { ok: false, message: c.message, distance: c.distance };
  return punchOut(u, c, ip);
}
/** The Super Admin's own attendance: the same rules and server time, without a location. */
export const adminCheckIn = (u: UserDoc, ip: string) => punchIn(u, null, ip);
export const adminCheckOut = (u: UserDoc, ip: string) => punchOut(u, null, ip);

async function punchIn(u: UserDoc, c: Place, ip: string): Promise<PunchResult> {
  const now = new Date(), date = dateKey(now);
  const { attendance } = await crmsDb();
  const open = await openRecord(u._id);
  if (open) return { ok: false, message: `You are already checked in (since ${timeLabel(open.checkIn.at)}). Check out first.`, distance: c?.distance };
  if (date < u.joiningDate) return { ok: false, message: "Your joining date has not come yet.", distance: c?.distance };
  if (await approvedLeaveOn(u._id, date)) return { ok: false, message: "You are on approved leave today.", distance: c?.distance };
  try {
    await attendance.insertOne({ _id: new ObjectId(), userId: u._id, date, checkIn: punch(now, c, ip), checkOut: null, open: true, durationMin: null, corrections: [], createdAt: now });
  } catch (e) {
    if (dup(e)) return { ok: false, message: "You have already checked in today.", distance: c?.distance };
    throw e;
  }
  return { ok: true, message: `Checked in at ${timeLabel(now)}.`, distance: c?.distance };
}

async function punchOut(u: UserDoc, c: Place, ip: string): Promise<PunchResult> {
  const now = new Date();
  const { attendance } = await crmsDb();
  const open = await openRecord(u._id);
  if (!open) {
    const today = await attendance.findOne({ userId: u._id, date: dateKey(now) });
    return { ok: false, message: today ? "You have already checked out today." : "You have not checked in yet.", distance: c?.distance };
  }
  const durationMin = minutesBetween(open.checkIn.at, now);
  // Only the open record changes, once: a second tap finds nothing to close
  const r = await attendance.updateOne({ _id: open._id, open: true }, { $set: { open: false, checkOut: punch(now, c, ip), durationMin } });
  if (!r.modifiedCount) return { ok: false, message: "You have already checked out.", distance: c?.distance };
  return { ok: true, message: `Checked out at ${timeLabel(now)}.`, distance: c?.distance };
}

/** The Super Admin's manual correction. A check-out earlier than the check-in is on the next day. */
export async function correctAttendance(admin: UserDoc, userId: string, date: string, inTime: string, outTime: string, reason: string, remove: boolean) {
  const u = (await employee(userId)) ?? fail("Not found.");
  if (!isDate(date)) fail("Choose a date.");
  if (reason.length < 5) fail("Give a reason for the correction (at least 5 characters).");
  const { attendance } = await crmsDb();
  const existing = await attendance.findOne({ userId: u._id, date });
  const describe = (r: Pick<AttendanceDoc, "checkIn" | "checkOut"> | null) => (r ? `${timeLabel(r.checkIn.at)}–${r.checkOut ? timeLabel(r.checkOut.at) : "open"}` : "none");
  if (remove) {
    if (!existing) fail("There is no record on this date.");
    await attendance.deleteOne({ _id: existing!._id });
    await audit(admin, "attendance-remove", `${u.name} ${date}: ${describe(existing)}. Reason: ${reason}`, u._id);
    return;
  }
  if (!isTime(inTime)) fail("Enter the check-in time.");
  if (outTime && !isTime(outTime)) fail("Enter a valid check-out time, or leave it empty.");
  const inAt = at(date, inTime);
  const outAt = outTime ? at(outTime <= inTime ? addDays(date, 1) : date, outTime) : null;
  const now = new Date();
  if (inAt > now || (outAt && outAt > now)) fail("Times cannot be in the future.");
  if (date < u.joiningDate) fail("This date is before the joining date.");
  if (await approvedLeaveOn(u._id, date)) fail("The employee has approved leave on this date.");
  const keep = (p?: Punch | null, at?: Date | null): Punch | null => (at ? { at, lat: p?.lat ?? null, lng: p?.lng ?? null, accuracy: p?.accuracy ?? null, distance: p?.distance ?? null, ip: p?.ip ?? null } : null);
  const next = { checkIn: keep(existing?.checkIn, inAt)!, checkOut: keep(existing?.checkOut, outAt), open: !outAt, durationMin: outAt ? minutesBetween(inAt, outAt) : null };
  const entry = { at: now, by: admin.email, reason, before: describe(existing), after: describe(next) };
  try {
    await attendance.updateOne({ userId: u._id, date }, { $set: next, $push: { corrections: entry }, $setOnInsert: { createdAt: now } }, { upsert: true });
  } catch (e) {
    if (dup(e)) fail("The employee already has another open check-in. Close it first.");
    throw e;
  }
  await audit(admin, "attendance-correct", `${u.name} ${date}: ${entry.before} → ${entry.after}. Reason: ${reason}`, u._id);
}

// ---------------------------------------------------------------- leave

export const LEAVE_TYPES: Record<LeaveType, string> = { sick: "Sick Leave", casual: "Casual Leave", other: "Other" };
export const LEAVE_STATUS: Record<LeaveStatus, string> = { pending: "Pending", approved: "Approved", rejected: "Rejected", cancelled: "Cancelled" };
const ACTIVE: LeaveStatus[] = ["pending", "approved"];

export async function requestLeave(u: UserDoc, form: FormData): Promise<number> {
  const type = text(form.get("type"), 10) as LeaveType;
  const start = text(form.get("start"), 10), end = text(form.get("end"), 10), reason = text(form.get("reason"), 500);
  if (!(type in LEAVE_TYPES)) fail("Choose a leave type.");
  if (!isDate(start) || !isDate(end) || end < start) fail("Choose a start date and an end date on or after it.");
  if (addDays(start, 60) < end) fail("A request can cover at most 60 days.");
  if (start < u.joiningDate) fail("The leave starts before your joining date.");
  if (reason.length < 3) fail("Give a reason.");
  const days = leaveDays(start, end, u.workDays, new Set((await getHolidays()).map((h) => h.date)));
  if (!days) fail("These dates have no working days.");
  const { leave, attendance } = await crmsDb();
  if (await attendance.findOne({ userId: u._id, date: { $gte: start, $lte: end } })) fail("You already have attendance recorded in these dates.");
  const doc: LeaveDoc = { _id: new ObjectId(), userId: u._id, type, start, end, days, reason, status: "pending", createdAt: new Date() };
  await leave.insertOne(doc);
  // Written first, then checked: of two overlapping requests sent together, the later one is removed
  const clash = await leave.findOne({ userId: u._id, _id: { $lt: doc._id }, status: { $in: ACTIVE }, start: { $lte: end }, end: { $gte: start } });
  if (clash) {
    await leave.deleteOne({ _id: doc._id });
    fail(`This overlaps another ${LEAVE_STATUS[clash.status].toLowerCase()} request (${clash.start} to ${clash.end}).`);
  }
  await audit(u, "leave-request", `${LEAVE_TYPES[type]} ${start} to ${end} (${days} day${days === 1 ? "" : "s"})`, doc._id);
  return days;
}

export async function cancelLeave(u: UserDoc, id: string) {
  const { leave } = await crmsDb();
  const r = await leave.updateOne({ _id: oid(id), userId: u._id, status: "pending" }, { $set: { status: "cancelled", cancelledAt: new Date() } });
  if (!r.modifiedCount) fail("Only pending requests can be cancelled.");
  await audit(u, "leave-cancel", id, new ObjectId(id));
}

export async function decideLeave(admin: UserDoc, id: string, approve: boolean, note: string) {
  const { leave, attendance, users } = await crmsDb();
  const l = (await leave.findOne({ _id: oid(id) })) ?? fail("Not found.");
  if (l.status !== "pending") fail("This request has already been decided or cancelled.");
  if (approve && (await attendance.findOne({ userId: l.userId, date: { $gte: l.start, $lte: l.end } }))) fail("The employee has attendance recorded in these dates, so the leave cannot be approved as it is.");
  const r = await leave.updateOne({ _id: l._id, status: "pending" }, { $set: { status: approve ? "approved" : "rejected", decidedAt: new Date(), decidedBy: admin.email, ...(note ? { note } : {}) } });
  if (!r.modifiedCount) fail("This request has already been decided or cancelled.");
  const who = await users.findOne({ _id: l.userId }, { projection: { name: 1 } });
  await audit(admin, approve ? "leave-approve" : "leave-reject", `${who?.name ?? "?"}: ${LEAVE_TYPES[l.type]} ${l.start} to ${l.end}${note ? `. Note: ${note}` : ""}`, l._id);
}

export async function leaveList(f: { userId?: ObjectId; month?: string; status?: LeaveStatus; limit?: number }) {
  const { leave } = await crmsDb();
  const q: Record<string, unknown> = {};
  if (f.userId) q.userId = f.userId;
  if (f.status) q.status = f.status;
  if (f.month && isMonth(f.month)) Object.assign(q, { start: { $lte: `${f.month}-31` }, end: { $gte: `${f.month}-01` } });
  return leave.find(q).sort({ start: -1, createdAt: -1 }).limit(f.limit ?? 500).toArray();
}

// ---------------------------------------------------------------- views

export type Day = { date: string; status: DayStatus; record: AttendanceDoc | null; holiday?: string; leave?: LeaveDoc };

/** Each day of a month for a set of employees, in one read per collection. */
async function days(list: UserDoc[], dates: string[], now: Date): Promise<Map<string, Day[]>> {
  const { attendance, leave } = await crmsDb();
  const ids = list.map((u) => u._id);
  const first = dates[0], last = dates[dates.length - 1];
  const [records, leaves, holidays] = await Promise.all([
    attendance.find({ userId: { $in: ids }, date: { $gte: first, $lte: last } }).toArray(),
    leave.find({ userId: { $in: ids }, status: "approved", start: { $lte: last }, end: { $gte: first } }).toArray(),
    getHolidays(),
  ]);
  const hol = new Map(holidays.map((h) => [h.date, h.name]));
  const out = new Map<string, Day[]>();
  for (const u of list) {
    const id = u._id.toHexString();
    out.set(id, dates.map((date) => {
      const record = records.find((r) => r.userId.equals(u._id) && r.date === date) ?? null;
      const l = leaves.find((x) => x.userId.equals(u._id) && x.start <= date && x.end >= date);
      return { date, record, holiday: hol.get(date), leave: l, status: dayStatus(date, u, { record, onLeave: !!l, holiday: hol.has(date), now }) };
    }));
  }
  return out;
}

/** Today for one employee: its status, and the record that is open (it may have begun yesterday) or else today's. */
export async function todayFor(u: UserDoc, now = new Date()) {
  const today = dateKey(now);
  const [day] = (await days([u], [today], now)).get(u._id.toHexString())!;
  const open = await openRecord(u._id);
  return { today, day, open, record: open ?? day.record };
}

export async function monthFor(u: UserDoc, ym: string, now = new Date()) {
  const list = (await days([u], monthDates(ym), now)).get(u._id.toHexString())!;
  const count = (s: DayStatus) => list.filter((d) => d.status === s).length;
  return {
    days: list,
    summary: { present: count("present") + count("checked-in"), absent: count("absent"), leave: count("leave"), off: count("off") + count("holiday"), workedMin: list.reduce((n, d) => n + (d.record?.durationMin ?? 0), 0) },
  };
}

export async function monthGrid(ym: string, now = new Date()) {
  const list = await employees();
  const dates = monthDates(ym);
  const map = await days(list, dates, now);
  // Deactivated employees are listed only when the month has records for them
  const rows = list.map((u) => ({ u, days: map.get(u._id.toHexString())! })).filter((r) => r.u.active || r.days.some((d) => d.record));
  return { dates, rows };
}

export async function dayOverview(date: string, q: string, now = new Date()) {
  const { leave } = await crmsDb();
  const list = await employees();
  const map = await days(list, [date], now);
  const rows = list.map((u) => ({ u, day: map.get(u._id.toHexString())![0] })).filter((r) => r.u.active || r.day.record);
  const active = rows.filter((r) => r.u.active);
  const scheduled = active.filter((r) => ["present", "checked-in", "absent", "leave", "pending"].includes(r.day.status));
  const is = (s: DayStatus) => rows.filter((r) => r.day.status === s).length;
  const cards = {
    active: active.length,
    scheduled: scheduled.length,
    present: is("present") + is("checked-in"),
    checkedIn: is("checked-in"),
    checkedOut: is("present"),
    notYet: is("pending"),
    absent: is("absent"),
    leave: is("leave"),
    pendingLeave: await leave.countDocuments({ status: "pending" }),
  };
  const needle = q.trim().toLowerCase();
  const shown = needle ? rows.filter((r) => `${r.u.name} ${r.u.employeeId} ${r.u.email}`.toLowerCase().includes(needle)) : rows;
  return { cards, rows: shown };
}

export async function auditList(targetId?: ObjectId, limit = 200) {
  const { audit } = await crmsDb();
  return audit.find(targetId ? { targetId } : {}).sort({ at: -1 }).limit(limit).toArray();
}
