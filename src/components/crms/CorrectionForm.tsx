import type { AttendanceDoc, UserDoc } from "@/lib/crms/db";
import { correctAttendanceAction } from "@/app/crms/actions";
import { timeLabel } from "@/lib/crms/time";

/** Manual attendance correction by the Super Admin. A reason is required and kept with the record and in the audit log. */
export default function CorrectionForm({ back, id, date, record, people }: { back: string; id?: string; date?: string; record?: AttendanceDoc | null; people?: UserDoc[] }) {
  return (
    <form action={correctAttendanceAction} className="cr-form">
      <input type="hidden" name="back" value={back} />
      {id && <input type="hidden" name="id" value={id} />}
      <div className="cr-form-grid">
        {people && (
          <label className="cr-field"><span>Employee</span>
            <select name="id" required defaultValue="">
              <option value="" disabled>Choose…</option>
              {people.map((u) => <option key={u._id.toHexString()} value={u._id.toHexString()}>{u.name} ({u.employeeId})</option>)}
            </select>
          </label>
        )}
        <label className="cr-field"><span>Date (shift start)</span><input type="date" name="date" required defaultValue={date} /></label>
        <label className="cr-field"><span>Check in</span><input type="time" name="in" defaultValue={record ? timeLabel(record.checkIn.at) : undefined} /></label>
        <label className="cr-field"><span>Check out (empty = still in; earlier = next day)</span><input type="time" name="out" defaultValue={record?.checkOut ? timeLabel(record.checkOut.at) : undefined} /></label>
      </div>
      <label className="cr-field"><span>Reason (required)</span><input name="reason" required minLength={5} maxLength={300} /></label>
      <div className="cr-inline">
        <button className="cr-btn" type="submit" name="remove" value="false">Save correction</button>
        <button className="cr-btn cr-btn-line" type="submit" name="remove" value="true">Remove the record</button>
      </div>
    </form>
  );
}
