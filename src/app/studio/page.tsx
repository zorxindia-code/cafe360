import Link from "next/link";
import { STATUS_LABEL, articlePath, formatDate } from "@/lib/journal/article";
import { requireUser, setupMissing } from "@/lib/journal/auth";
import { journalConfigured } from "@/lib/journal/db";
import { listArticles } from "@/lib/journal/store";
import { createAction } from "./actions";

export default async function Page() {
  await requireUser("editor");
  if (!journalConfigured()) return <main className="sd-main"><div className="sd-note">The database is not set up: {setupMissing().join(", ")}. See docs/journal.md.</div></main>;
  const list = await listArticles();
  return (
    <main className="sd-main">
      <div className="sd-row">
        <h1>Journal articles</h1>
        <form action={createAction}><button className="sd-btn" type="submit">New article</button></form>
      </div>
      <p className="sd-muted">Drafts are private. An article appears on <Link href="/blog" target="_blank">/blog</Link> only after a publisher publishes it.</p>
      {list.length === 0 ? <p className="sd-empty">No articles yet.</p> : (
        <table className="sd-table">
          <thead><tr><th>Title</th><th>Status</th><th>Last saved</th><th><span className="sr-only">Links</span></th></tr></thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.id}>
                <td><Link href={`/studio/articles/${a.id}`}>{a.draft.title || "Untitled article"}</Link><div className="sd-muted">/blog/{a.draft.slug || "…"}</div></td>
                <td><span className={`sd-status sd-${a.status}`}>{STATUS_LABEL[a.status]}</span>{a.status !== "draft" && a.changed && <span className="sd-muted"> · unpublished changes</span>}</td>
                <td>{formatDate(a.savedAt)}<div className="sd-muted">{a.savedBy}</div></td>
                <td className="sd-links">
                  <Link href={`/studio/articles/${a.id}`}>Edit</Link>
                  <Link href={`/studio/articles/${a.id}/preview`} target="_blank">Preview</Link>
                  {a.status === "published" && a.liveSlug && <Link href={articlePath(a.liveSlug)} target="_blank">View live</Link>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
