import type { Metadata } from "next";
import MediaLibrary from "@/components/studio/MediaLibrary";
import SetupNote from "@/components/studio/SetupNote";
import { requireUser } from "@/lib/journal/auth";
import { journalConfigured } from "@/lib/journal/db";
import { atLeast } from "@/lib/journal/roles";
import { listMedia } from "@/lib/journal/store";

export const metadata: Metadata = { title: "Media library" };

export default async function Page() {
  const u = await requireUser("editor");
  if (!journalConfigured()) return <SetupNote />;
  return (
    <main className="sd-main">
      <h1>Media library</h1>
      <p className="sd-muted">Images are stored in the Journal database and served from this site. Visitors get resized WebP versions automatically; thumbnails here use the same optimisation.</p>
      <MediaLibrary initial={await listMedia()} canDelete={atLeast(u.role, "admin")} />
    </main>
  );
}
