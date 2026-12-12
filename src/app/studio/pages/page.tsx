import type { Metadata } from "next";
import PageSeoEditor from "@/components/studio/PageSeoEditor";
import SetupNote from "@/components/studio/SetupNote";
import { requireUser } from "@/lib/journal/auth";
import { journalConfigured } from "@/lib/journal/db";
import { atLeast } from "@/lib/journal/roles";
import { PAGES } from "@/lib/seo/pages";
import { readSetting } from "@/lib/seo/settings";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Page SEO" };

export default async function Page() {
  const u = await requireUser("editor");
  if (!journalConfigured()) return <SetupNote />;
  const overrides = await readSetting("pages");
  return (
    <main className="sd-main">
      <h1>Page SEO</h1>
      <p className="sd-muted">How the site&apos;s main pages appear in search results and when shared. Leave a field empty to keep the default shown as its placeholder. Addresses, headings and page content are not changed here.</p>
      {!atLeast(u.role, "seo") && <p className="sd-note">You can view these settings. An SEO Specialist or Administrator can change them.</p>}
      <div className="sd-stack">
        {PAGES.map((p) => <PageSeoEditor key={p.key} page={p} value={overrides[p.key] ?? {}} siteOrigin={site.url} canEdit={atLeast(u.role, "seo")} />)}
      </div>
    </main>
  );
}
