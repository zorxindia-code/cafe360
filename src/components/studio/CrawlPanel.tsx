"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { crawlAction } from "@/app/studio/actions";
import type { CrawlReport } from "@/lib/seo/crawler";
import { formatDateTime } from "./format";

const indexState = (p: CrawlReport["pages"][number]) => (p.status !== 200 ? "—" : `${p.robotsMeta},${p.xRobotsTag}`.toLowerCase().includes("noindex") ? "Noindex" : "Indexable");

/** Runs a live crawl of the site and shows exactly what it found. */
export default function CrawlPanel({ report, canRun }: { report: CrawlReport | null; canRun: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = () => start(async () => { setError(null); const r = await crawlAction(); if (!r.ok) setError(r.message); router.refresh(); });
  const path = (u: string) => (report ? u.replace(report.origin, "") || "/" : u);
  const issues = report?.issues.filter((i) => i.level === "issue") ?? [];
  const warns = report?.issues.filter((i) => i.level === "warn") ?? [];
  return (
    <>
      <div className="sd-inline">
        {canRun && <button className="sd-btn" type="button" disabled={pending} onClick={run}>{pending ? "Crawling… (up to 40 s)" : report ? "Run a new crawl" : "Run a crawl"}</button>}
        {report && <span className="sd-muted">Last crawl {formatDateTime(report.at)} by {report.by} · {report.origin} · {report.pages.length} pages in {(report.durationMs / 1000).toFixed(1)} s{report.limitReached ? ` · stopped at the limit of ${report.limitReached}, ${report.notChecked} not checked` : ""}</span>}
      </div>
      {error && <p className="sd-error" role="alert">{error}</p>}
      {!report ? <p className="sd-muted">No crawl yet.</p> : (
        <>
          <p className="sd-muted">{issues.length} issue{issues.length === 1 ? "" : "s"} · {warns.length} warning{warns.length === 1 ? "" : "s"} · {report.pages.filter((p) => p.status === 200).length} pages answered 200 · {report.sitemapCount} addresses in the sitemap</p>
          {report.issues.length > 0 && (
            <ul className="sd-findings">
              {[...issues, ...warns].slice(0, 60).map((i, n) => <li key={n} className={`sd-f-${i.level}`}><span className="sd-f-area">{i.url}</span><span>{i.message}</span></li>)}
            </ul>
          )}
          <div className="sd-table-wrap">
            <table className="sd-table">
              <thead><tr><th>Address</th><th>HTTP</th><th>Title</th><th className="sd-hide-s">Description</th><th className="sd-hide-s">Canonical</th><th>H1</th><th className="sd-hide-s">Images without alt</th><th>Indexing</th></tr></thead>
              <tbody>
                {report.pages.map((p) => (
                  <tr key={p.url}>
                    <td><code>{path(p.url)}</code>{p.redirects.length > 0 && <div className="sd-muted">{p.redirects.length} redirect{p.redirects.length > 1 ? "s" : ""}</div>}</td>
                    <td>{p.error ? <span className="sd-error">{p.error}</span> : p.status}</td>
                    <td>{p.title ? `${p.title.length} chars` : p.status === 200 ? <span className="sd-error">missing</span> : "—"}</td>
                    <td className="sd-hide-s">{p.description ? `${p.description.length} chars` : p.status === 200 ? <span className="sd-error">missing</span> : "—"}</td>
                    <td className="sd-hide-s">{p.canonical ? path(p.canonical) : p.status === 200 ? "none" : "—"}</td>
                    <td>{p.status === 200 ? p.h1 : "—"}</td>
                    <td className="sd-hide-s">{p.status === 200 ? `${p.imagesMissingAlt} of ${p.images}` : "—"}</td>
                    <td>{indexState(p)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {report.robotsTxt !== null && <p className="sd-muted">robots.txt was read and reported, not obeyed: the crawl is the site&apos;s own check. While the staging noindex is on, every page shows Noindex.</p>}
        </>
      )}
    </>
  );
}
