import type { Metadata } from "next";
import Calendar from "@/components/crms/Calendar";
import DayDetail from "@/components/crms/DayDetail";
import MyToday from "@/components/crms/MyToday";
import { requireUser } from "@/lib/crms/auth";
import { monthFor } from "@/lib/crms/store";
import { dateKey, durationLabel, isMonth } from "@/lib/crms/time";

export const metadata: Metadata = { title: "My attendance" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const u = await requireUser("admin");
  const sp = await searchParams;
  const now = new Date();
  const ym = isMonth(sp.month) ? sp.month : dateKey(now).slice(0, 7);
  const month = await monthFor(u, ym, now);
  const selected = typeof sp.day === "string" ? month.days.find((d) => d.date === sp.day) : undefined;
  const href = (q: Record<string, string>) => `/crms/admin/my-attendance?${new URLSearchParams(q)}`;
  return (
    <>
      <h1>My attendance</h1>
      <p className="cr-muted">Your own check in and out, kept in the attendance records. No location is asked for.</p>
      <MyToday u={u} now={now} />
      <section className="cr-card">
        <p className="cr-muted" style={{ marginTop: 0 }}>This month: {month.summary.present} day{month.summary.present === 1 ? "" : "s"} recorded · {durationLabel(month.summary.workedMin)} worked</p>
        <Calendar ym={ym} days={month.days} href={href} selected={selected?.date} />
      </section>
      {selected && <DayDetail d={selected} admin />}
    </>
  );
}
