// What a day counts as for one employee. Pure module (no server imports).
import { addDays, at, weekday } from "./time";

export type DayStatus = "present" | "checked-in" | "absent" | "leave" | "off" | "holiday" | "pending" | "none";
export const STATUS_LABEL: Record<DayStatus, string> = {
  present: "Present", "checked-in": "Checked In", absent: "Absent", leave: "Approved Leave",
  off: "Weekly Off", holiday: "Holiday", pending: "Not Yet Recorded", none: "—",
};
/** For the calendar on narrow screens. */
export const STATUS_SHORT: Record<DayStatus, string> = {
  present: "Present", "checked-in": "In", absent: "Absent", leave: "Leave", off: "Off", holiday: "Holiday", pending: "", none: "",
};
/** Colour only where it means something: green present, amber checked in, red absent. */
export const STATUS_TONE: Partial<Record<DayStatus, "ok" | "warn" | "bad">> = { present: "ok", "checked-in": "warn", absent: "bad" };

export type Schedule = { workDays: number[]; shiftStart: string; shiftEnd: string; joiningDate: string };
export const DEFAULT_SCHEDULE = { workDays: [1, 2, 3, 4, 5, 6], shiftStart: "09:00", shiftEnd: "18:00" };

/** When the working day that starts on this date ends. An end at or before the start is the next morning. */
export const shiftEndsAt = (date: string, s: Pick<Schedule, "shiftStart" | "shiftEnd">) => at(s.shiftEnd <= s.shiftStart ? addDays(date, 1) : date, s.shiftEnd);

export const isWorkDay = (date: string, s: Pick<Schedule, "workDays">) => s.workDays.includes(weekday(date));

/** Never absent in the future or before that day's shift has ended. */
export function dayStatus(date: string, s: Schedule, c: { record?: { open: boolean } | null; onLeave: boolean; holiday: boolean; now: Date }): DayStatus {
  if (c.record) return c.record.open ? "checked-in" : "present";
  if (date < s.joiningDate || !s.workDays.length) return "none";
  if (c.holiday) return "holiday";
  if (!isWorkDay(date, s)) return "off";
  if (c.onLeave) return "leave";
  return c.now >= shiftEndsAt(date, s) ? "absent" : "pending";
}

/** Leave days: the working days in the range that are not holidays. */
export function leaveDays(start: string, end: string, workDays: number[], holidays: Set<string>): number {
  let n = 0;
  for (let d = start; d <= end; d = addDays(d, 1)) if (workDays.includes(weekday(d)) && !holidays.has(d)) n++;
  return n;
}
