import type { Metadata } from "next";
import { requireUser } from "@/lib/journal/auth";

export const metadata: Metadata = { title: "Analytics" };

/**
 * Search Console and Google Analytics are not connected: the studio shows no traffic, rankings or
 * clicks until they are. Nothing here is estimated. Both are free Google services; connecting them
 * needs the owner's Google account and a server-side service account (never a key in the browser).
 */
export default async function Page() {
  await requireUser("editor");
  return (
    <main className="sd-main">
      <h1>Analytics</h1>
      <p className="sd-muted">Traffic, clicks and rankings come only from Google&apos;s own data. Until a service is connected, the studio shows nothing rather than an estimate.</p>
      <div className="sd-grid2">
        <section className="sd-panel">
          <h2>Google Search Console <span className="sd-tag sd-tag-off">Not connected</span></h2>
          <p>Shows which searches bring people to the site, clicks, impressions, average position and indexing problems.</p>
          <h3 className="sd-h3">To connect</h3>
          <ol className="sd-list">
            <li>After launch, verify the production domain in Search Console with the café&apos;s Google account.</li>
            <li>Create a Google Cloud service account (free) and add its email to the property as a restricted user.</li>
            <li>Store its key only as a server environment variable in Vercel (never in the code or the browser).</li>
            <li>Ask the developer to enable the Search Console connection in the studio.</li>
          </ol>
        </section>
        <section className="sd-panel">
          <h2>Google Analytics 4 <span className="sd-tag sd-tag-off">Not connected</span></h2>
          <p>Shows visitors, popular pages and where visitors come from. It needs a cookie notice before it collects anything from visitors.</p>
          <h3 className="sd-h3">To connect</h3>
          <ol className="sd-list">
            <li>Create a GA4 property for the production domain with the café&apos;s Google account.</li>
            <li>Agree the cookie and consent wording for the site.</li>
            <li>Grant the same service account read access to the property; keep its key server-side only.</li>
            <li>Ask the developer to add the measurement tag and the studio report.</li>
          </ol>
        </section>
      </div>
      <section className="sd-panel">
        <h2>Measured today</h2>
        <p className="sd-muted">Without these connections the studio measures only what it can see itself: the articles, their SEO checks, page settings, structured data, redirects and the sitemap (Overview and Technical SEO).</p>
      </section>
    </main>
  );
}
