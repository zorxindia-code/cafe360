import type { Metadata } from "next";
import BusinessEditor from "@/components/studio/BusinessEditor";
import SetupNote from "@/components/studio/SetupNote";
import { branches, shown } from "@/data/locations";
import { requireUser } from "@/lib/journal/auth";
import { journalConfigured } from "@/lib/journal/db";
import { atLeast } from "@/lib/journal/roles";
import { businessDefaults, readSetting } from "@/lib/seo/settings";
import { structuredData } from "@/lib/structured-data";

export const metadata: Metadata = { title: "Local SEO" };

export default async function Page() {
  const u = await requireUser("editor");
  if (!journalConfigured()) return <SetupNote />;
  const [overrides, schema] = await Promise.all([readSetting("business"), structuredData()]);
  const b = branches[0];
  return (
    <main className="sd-main">
      <h1>Local SEO</h1>
      <p className="sd-muted">The business details shown in the footer, on Visit Us, on Our Story and in the structured data search engines read. Leave a field empty to keep the confirmed default shown as its placeholder.</p>
      {!atLeast(u.role, "seo") && <p className="sd-note">You can view these details. An SEO Specialist or Administrator can change them.</p>}
      <div className="sd-cols">
        <BusinessEditor value={overrides} defaults={businessDefaults()} canEdit={atLeast(u.role, "seo")} />
        <aside className="sd-col-side">
          <section className="sd-panel">
            <h2>Fixed details</h2>
            <dl className="sd-dl">
              <div><dt>Business name</dt><dd>CAFE360</dd></div>
              <div><dt>Map pin</dt><dd>25.1497789, 55.2944217</dd></div>
              <div><dt>Get Directions link</dt><dd><a href={shown(b.directionsUrl) ?? "#"} target="_blank" rel="noopener noreferrer">Google Maps listing</a></dd></div>
            </dl>
            <p className="sd-muted">The directions link opens the Google Maps listing the client approved. It stays until that listing is officially rebranded. The Google Business Profile itself is never changed from the studio.</p>
          </section>
          <section className="sd-panel">
            <h2>Structured data</h2>
            <p className="sd-muted">What search engines read on every page (schema.org CafeOrCoffeeShop), from the saved details.</p>
            <pre className="sd-code">{JSON.stringify(schema["@graph"][0], null, 2)}</pre>
          </section>
        </aside>
      </div>
    </main>
  );
}
