import type { Metadata } from "next";
import ActivityList from "@/components/studio/ActivityList";
import SetupNote from "@/components/studio/SetupNote";
import { requireUser } from "@/lib/journal/auth";
import { journalConfigured } from "@/lib/journal/db";
import { atLeast } from "@/lib/journal/roles";
import { recentActivity } from "@/lib/journal/store";

export const metadata: Metadata = { title: "Activity log" };

/** Everything done in the studio in the last 90 days, sign-ins included. Administrators only. */
export default async function Page() {
  const u = await requireUser("editor");
  if (!atLeast(u.role, "admin")) return <main className="sd-main"><h1>Activity log</h1><p className="sd-note">Only an Administrator can see the activity log.</p></main>;
  if (!journalConfigured()) return <SetupNote />;
  return (
    <main className="sd-main">
      <h1>Activity log</h1>
      <p className="sd-muted">The latest 300 actions, including sign-ins and autosaves. Entries are deleted automatically after 90 days.</p>
      <section className="sd-panel"><ActivityList items={await recentActivity(300, { includeSignIns: true })} /></section>
    </main>
  );
}
