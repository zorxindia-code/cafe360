import type { UserDoc } from "@/lib/crms/db";
import { DEFAULT_SCHEDULE } from "@/lib/crms/status";
import { WEEKDAYS } from "@/lib/crms/time";

/** The employee's details and schedule, for the create and edit forms. Days not ticked are weekly offs. */
export default function EmployeeFields({ u }: { u?: UserDoc }) {
  const days = u?.workDays ?? DEFAULT_SCHEDULE.workDays;
  return (
    <>
      <div className="cr-form-grid">
        <label className="cr-field"><span>Full name</span><input name="name" required maxLength={100} defaultValue={u?.name} /></label>
        <label className="cr-field"><span>Email</span><input name="email" type="email" required maxLength={200} defaultValue={u?.email} /></label>
        <label className="cr-field"><span>Employee ID</span><input name="employeeId" required maxLength={20} pattern="[A-Za-z0-9_\-]+" defaultValue={u?.employeeId} /></label>
        <label className="cr-field"><span>Designation</span><input name="designation" required maxLength={80} defaultValue={u?.designation} /></label>
        <label className="cr-field"><span>Joining date</span><input name="joiningDate" type="date" required defaultValue={u?.joiningDate} /></label>
        <label className="cr-field"><span>Shift start</span><input name="shiftStart" type="time" required defaultValue={u?.shiftStart ?? DEFAULT_SCHEDULE.shiftStart} /></label>
        <label className="cr-field"><span>Shift end (earlier than start = next day)</span><input name="shiftEnd" type="time" required defaultValue={u?.shiftEnd ?? DEFAULT_SCHEDULE.shiftEnd} /></label>
      </div>
      <fieldset className="cr-days">
        <legend>Working days (unticked days are weekly offs)</legend>
        {WEEKDAYS.map((w, i) => <label key={w}><input type="checkbox" name="workDays" value={i} defaultChecked={days.includes(i)} />{w}</label>)}
      </fieldset>
    </>
  );
}
