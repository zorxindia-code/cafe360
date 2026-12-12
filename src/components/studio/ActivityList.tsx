import { formatDateTime } from "./format";
import type { LogEntry } from "@/lib/journal/store";

const LABEL: Record<string, string> = {
  "sign-in": "Signed in", create: "Created", save: "Saved", autosave: "Autosaved", publish: "Published", unpublish: "Unpublished",
  archive: "Archived", restore: "Restored from archive", delete: "Deleted", "restore-version": "Restored a version", upload: "Uploaded an image",
  "media-details": "Edited image details", "media-delete": "Deleted an image", "page-seo": "Edited page SEO", "local-seo": "Edited business details",
  redirect: "Saved a redirect", crawl: "Ran a live crawl", keywords: "Edited keywords", "redirect-delete": "Removed a redirect",
};

export default function ActivityList({ items }: { items: LogEntry[] }) {
  if (!items.length) return <p className="sd-muted">No activity yet.</p>;
  return (
    <ul className="sd-activity">
      {items.map((l, i) => (
        <li key={i}>
          <time dateTime={l.at}>{formatDateTime(l.at)}</time>
          <span><strong>{LABEL[l.action] ?? l.action}</strong>{l.action === "sign-in" && !l.ok ? " (failed)" : ""}{l.note ? ` · ${l.note}` : ""}</span>
          <span className="sd-muted">{l.actor}</span>
        </li>
      ))}
    </ul>
  );
}
