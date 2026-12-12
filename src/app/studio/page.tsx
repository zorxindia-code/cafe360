import Link from "next/link";
import SetupNote from "@/components/studio/SetupNote";
import { requireUser } from "@/lib/journal/auth";
import { journalConfigured } from "@/lib/journal/db";
import { atLeast } from "@/lib/journal/roles";
import { recentActivity } from "@/lib/journal/store";
import { siteAudit } from "@/lib/seo/audit";
import { createAction } from "./actions";
import ActivityList from "@/components/studio/ActivityList";

export default async function Page() {
  const u = await requireUser("editor");
  if (!journalConfigured()) return <SetupNote />;
  const [a, activity] = await Promise.all([siteAudit(), recentActivity(8)]);
  const pct = a.health.total ? Math.round((a.health.passed / a.health.total) * 100) : 0;
  const issues = a.findings.filter((f) => f.level === "issue");
  const warns = a.findings.filter((f) => f.level === "warn");
  const altTotal = a.missingAlt.covers + a.missingAlt.body;
  return (
    <main className="sd-main">
      <div className="sd-row">
        <h1>Overview</h1>
        <div className="sd-inline">
          <form action={createAction}><button className="sd-btn" type="submit">New article</button></form>
          <Link className="sd-btn sd-btn-line" href="/studio/media">Upload images</Link>
        </div>
      </div>

      <section className="sd-stats" aria-label="Journal articles">
        <Link href="/studio/articles?status=published" className="sd-stat"><strong>{a.counts.published}</strong><span>Published</span></Link>
        <Link href="/studio/articles?status=draft" className="sd-stat"><strong>{a.counts.draft}</strong><span>Drafts</span></Link>
        <Link href="/studio/articles?status=unpublished" className="sd-stat"><strong>{a.counts.unpublished}</strong><span>Unpublished</span></Link>
        <Link href="/studio/articles?status=archived" className="sd-stat"><strong>{a.counts.archived}</strong><span>Archived</span></Link>
        <div className="sd-stat sd-stat-muted"><strong>—</strong><span>Scheduled <em>not available: publishing is immediate</em></span></div>
      </section>

      <div className="sd-grid2">
        <section className="sd-panel">
          <h2>SEO checks</h2>
          <p className="sd-big">{a.health.passed} <span>of {a.health.total} checks passed</span></p>
          <div className="sd-meter" role="img" aria-label={`${pct}% of checks passed`}><span style={{ width: `${pct}%` }} /></div>
          <p className="sd-muted">Measured on the published articles and the five main pages. {issues.length} issue{issues.length === 1 ? "" : "s"}, {warns.length} suggestion{warns.length === 1 ? "" : "s"}.</p>
          <p className="sd-muted">Search engines: {a.indexable ? <strong>the site is open to indexing</strong> : <strong>kept out (staging noindex is on)</strong>}. <Link href="/studio/technical">Technical SEO</Link></p>
        </section>
        <section className="sd-panel">
          <h2>Needs attention</h2>
          <ul className="sd-attn">
            <li><span className={a.missingMeta ? "sd-dot sd-dot-warn" : "sd-dot"} />Missing titles or descriptions <strong>{a.missingMeta}</strong></li>
            <li><span className={altTotal ? "sd-dot sd-dot-issue" : "sd-dot"} />Article images without alt text <strong>{altTotal}</strong></li>
            <li><span className={a.missingAlt.library ? "sd-dot sd-dot-warn" : "sd-dot"} />Library images without alt text <strong>{a.missingAlt.library}</strong></li>
            <li><span className={a.broken.length ? "sd-dot sd-dot-issue" : "sd-dot"} />Broken internal links <strong>{a.broken.length}</strong></li>
            <li><span className={a.duplicates.length ? "sd-dot sd-dot-issue" : "sd-dot"} />Duplicate titles or descriptions <strong>{a.duplicates.length}</strong></li>
            <li><span className={a.counts.changed ? "sd-dot sd-dot-warn" : "sd-dot"} />Published articles with unpublished edits <strong>{a.counts.changed}</strong></li>
          </ul>
        </section>
      </div>

      <div className="sd-grid2">
        <section className="sd-panel">
          <h2>Recommendations</h2>
          {a.findings.length === 0 ? <p className="sd-muted">Nothing to fix right now.</p> : (
            <ul className="sd-findings">
              {[...issues, ...warns].slice(0, 10).map((f, i) => (
                <li key={i} className={`sd-f-${f.level}`}>
                  <span className="sd-f-area">{f.area}</span>
                  {f.href ? <Link href={f.href}>{f.message}</Link> : <span>{f.message}</span>}
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="sd-panel">
          <h2>Recent activity</h2>
          <ActivityList items={activity} />
          {atLeast(u.role, "admin") && <p className="sd-muted"><Link href="/studio/activity">Full activity log</Link></p>}
        </section>
      </div>

      <section className="sd-panel">
        <h2>Quick actions</h2>
        <div className="sd-inline">
          <Link className="sd-btn sd-btn-line" href="/studio/articles">All articles</Link>
          <Link className="sd-btn sd-btn-line" href="/studio/pages">Edit page SEO</Link>
          <Link className="sd-btn sd-btn-line" href="/studio/local">Business details</Link>
          <Link className="sd-btn sd-btn-line" href="/studio/technical#redirects">Redirects</Link>
          <a className="sd-btn sd-btn-line" href="/sitemap.xml" target="_blank" rel="noopener">Sitemap</a>
        </div>
      </section>
    </main>
  );
}
