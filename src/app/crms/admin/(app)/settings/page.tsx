import type { Metadata } from "next";
import Flash from "@/components/crms/Flash";
import { holidayAction, saveOfficeAction } from "@/app/crms/actions";
import { requireUser } from "@/lib/crms/auth";
import { DEFAULT_OFFICE } from "@/lib/crms/geo";
import { getHolidays, getOffice } from "@/lib/crms/store";
import { longDate } from "@/lib/crms/time";

export const metadata: Metadata = { title: "Settings" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireUser("admin");
  const sp = await searchParams;
  const [o, holidays] = await Promise.all([getOffice(), getHolidays()]);
  const back = "/crms/admin/settings";
  return (
    <>
      <Flash sp={sp} />
      <h1>Settings</h1>
      <div className="cr-grid2">
        <section className="cr-card">
          <h2>Office location</h2>
          <p className="cr-muted">Check in and out are allowed within the radius of this point. The default is CAFE360&apos;s map pin ({DEFAULT_OFFICE.lat}, {DEFAULT_OFFICE.lng}); the plus code 47XV+XQ2 is 12.5 m from it. <a href={`https://www.google.com/maps?q=${o.lat},${o.lng}`} target="_blank" rel="noopener">See the current point on Google Maps ↗</a></p>
          <form action={saveOfficeAction} className="cr-form">
            <input type="hidden" name="back" value={back} />
            <div className="cr-form-grid">
              <label className="cr-field"><span>Latitude</span><input name="lat" inputMode="decimal" required defaultValue={o.lat} /></label>
              <label className="cr-field"><span>Longitude</span><input name="lng" inputMode="decimal" required defaultValue={o.lng} /></label>
              <label className="cr-field"><span>Radius (metres)</span><input name="radius" type="number" min={50} max={5000} required defaultValue={o.radius} /></label>
              <label className="cr-field"><span>Accuracy needed (± metres)</span><input name="maxAccuracy" type="number" min={10} max={500} required defaultValue={o.maxAccuracy} /></label>
            </div>
            <label className="cr-field"><span>Address (for reference)</span><input name="address" maxLength={200} defaultValue={o.address} /></label>
            <div><button className="cr-btn" type="submit">Save location</button></div>
          </form>
        </section>
        <section className="cr-card">
          <h2>Holidays</h2>
          <p className="cr-muted">Holidays are not counted as absence or as leave days.</p>
          {holidays.length ? (
            <ul style={{ paddingLeft: 18 }}>
              {holidays.map((h) => (
                <li key={h.date}>
                  <form action={holidayAction} className="cr-inline" style={{ alignItems: "center" }}>
                    <input type="hidden" name="back" value={back} /><input type="hidden" name="date" value={h.date} /><input type="hidden" name="remove" value="true" />
                    <span>{longDate(h.date)}: {h.name}</span> <button className="cr-link" type="submit">Remove</button>
                  </form>
                </li>
              ))}
            </ul>
          ) : <p className="cr-muted">No holidays yet.</p>}
          <form action={holidayAction} className="cr-inline">
            <input type="hidden" name="back" value={back} /><input type="hidden" name="remove" value="false" />
            <label className="cr-field"><span>Date</span><input type="date" name="date" required /></label>
            <label className="cr-field"><span>Name</span><input name="name" required maxLength={80} /></label>
            <button className="cr-btn cr-btn-line" type="submit">Add holiday</button>
          </form>
        </section>
      </div>
    </>
  );
}
