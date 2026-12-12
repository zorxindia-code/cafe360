import type { Metadata } from "next";
import Link from "next/link";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import CrawlPanel from "@/components/studio/CrawlPanel";
import RedirectManager from "@/components/studio/RedirectManager";
import SetupNote from "@/components/studio/SetupNote";
import { requireUser } from "@/lib/journal/auth";
import { journalConfigured } from "@/lib/journal/db";
import { atLeast } from "@/lib/journal/roles";
import { siteAudit } from "@/lib/seo/audit";
import { readSetting } from "@/lib/seo/settings";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Technical SEO" };

export default async function Page() {
  const u = await requireUser("editor");
  if (!journalConfigured()) return <SetupNote />;
  const [a, map, crawl] = await Promise.all([siteAudit(), sitemap(), readSetting("crawl")]);
  const r = robots();
  const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
  return (
    <main className="sd-main">
      <h1>Technical SEO</h1>

      <div className="sd-grid2">
        <section className="sd-panel">
          <h2>Indexing</h2>
          {a.indexable ? <p><span className="sd-dot sd-dot-ok" />The site is open to search engines.</p> : (
            <>
              <p><span className="sd-dot sd-dot-warn" /><strong>Staging noindex is on:</strong> every page tells search engines to stay out.</p>
              <p className="sd-muted">This is set by the deployment, not the studio, so it cannot be switched off here by accident. It opens only with SITE_INDEXABLE=true, a public https NEXT_PUBLIC_SITE_URL and a production build (docs/seo/launch.md).</p>
            </>
          )}
          <p className="sd-muted">Site address: {site.url}</p>
        </section>
        <section className="sd-panel">
          <h2>robots.txt</h2>
          <pre className="sd-code">{rules.map((x) => `User-agent: ${x.userAgent}\n${[x.allow].flat().filter(Boolean).map((p) => `Allow: ${p}`).join("\n")}${x.allow ? "\n" : ""}${[x.disallow].flat().filter(Boolean).map((p) => `Disallow: ${p}`).join("\n")}`).join("\n\n")}{r.sitemap ? `\n\nSitemap: ${r.sitemap}` : ""}</pre>
          <p className="sd-muted">The studio is always disallowed. <a href="/robots.txt" target="_blank" rel="noopener">Open robots.txt</a></p>
        </section>
      </div>

      <section className="sd-panel">
        <h2>Sitemap <span className="sd-muted">{map.length} addresses</span></h2>
        <p className="sd-muted">The main pages and every published article that is indexable and has its own canonical address. Drafts, unpublished and archived articles, noindex pages and the studio are never listed. <a href="/sitemap.xml" target="_blank" rel="noopener">Open sitemap.xml</a></p>
        <ul className="sd-list sd-cols-list">{map.map((m) => <li key={m.url}>{m.url.replace(site.url, "") || "/"}</li>)}</ul>
      </section>

      <section className="sd-panel" id="crawl">
        <h2>Live crawl</h2>
        <p className="sd-muted">Fetches the site&apos;s own pages (only {site.url}, never the studio or files) and checks HTTP status, redirects, titles, descriptions, canonicals, headings, image alt text, internal links and indexing. At most 60 pages, 3 at a time.</p>
        <CrawlPanel report={crawl} canRun={atLeast(u.role, "seo")} />
      </section>

      <section className="sd-panel">
        <h2>Checks from stored content <span className="sd-muted">{a.findings.filter((f) => f.level === "issue").length} issues · {a.findings.filter((f) => f.level === "warn").length} suggestions</span></h2>
        {a.findings.length === 0 ? <p className="sd-muted">No problems found.</p> : (
          <ul className="sd-findings">
            {a.findings.map((f, i) => <li key={i} className={`sd-f-${f.level}`}><span className="sd-f-area">{f.area}</span>{f.href ? <Link href={f.href}>{f.message}</Link> : <span>{f.message}</span>}</li>)}
          </ul>
        )}
      </section>

      <section className="sd-panel">
        <h2>Published articles</h2>
        {a.perArticle.length === 0 ? <p className="sd-muted">Nothing published yet.</p> : (
          <div className="sd-table-wrap">
            <table className="sd-table">
              <thead><tr><th>Article</th><th>Passed</th><th>Warnings</th><th>Issues</th><th>Structured data</th><th>Indexing</th></tr></thead>
              <tbody>
                {a.perArticle.map(({ a: x, summary, checks }) => (
                  <tr key={x.id}>
                    <td><Link href={`/studio/articles/${x.id}`}>{x.live!.title}</Link><div className="sd-muted">/blog/{x.live!.slug}</div></td>
                    <td>{summary.pass}</td><td>{summary.warn}</td><td>{summary.issue}</td>
                    <td>{checks.find((c) => c.id === "schema")?.level === "pass" ? "Valid" : "Incomplete"}</td>
                    <td>{x.live!.noindex ? "Noindex" : x.live!.canonical && !x.live!.canonical.endsWith(`/blog/${x.live!.slug}`) ? "Canonical elsewhere" : "Indexable"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="sd-panel" id="redirects">
        <h2>Redirects</h2>
        <p className="sd-muted">Send an old address to a new one. Only addresses without a page of their own can be redirected; loops and chains are refused. When a published article&apos;s address changes, a redirect is added automatically.</p>
        <RedirectManager list={a.redirects} issues={a.redirectIssues} canEdit={atLeast(u.role, "seo")} />
      </section>
    </main>
  );
}
