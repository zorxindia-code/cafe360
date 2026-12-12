import type { Metadata } from "next";
import ArticleList from "@/components/studio/ArticleList";
import SetupNote from "@/components/studio/SetupNote";
import { requireUser } from "@/lib/journal/auth";
import { journalConfigured } from "@/lib/journal/db";
import { listArticles } from "@/lib/journal/store";
import { createAction } from "../actions";

export const metadata: Metadata = { title: "Journal" };

export default async function Page({ searchParams }: PageProps<"/studio/articles">) {
  await requireUser("editor");
  if (!journalConfigured()) return <SetupNote />;
  const sp = await searchParams;
  const list = await listArticles();
  const status = typeof sp.status === "string" ? sp.status : "";
  return (
    <main className="sd-main">
      <div className="sd-row">
        <h1>Journal</h1>
        <form action={createAction}><button className="sd-btn" type="submit">New article</button></form>
      </div>
      <p className="sd-muted">Drafts are private. An article appears on <a href="/blog" target="_blank" rel="noopener">/blog</a> only after an SEO Specialist or Administrator publishes it.</p>
      <ArticleList items={list.map((a) => ({
        id: a.id, title: a.draft.title, slug: a.draft.slug, status: a.status, changed: a.changed, liveSlug: a.liveSlug,
        category: a.draft.category, tags: a.draft.tags, featured: a.draft.featured, author: a.draft.author,
        publishedAt: a.live?.publishedAt ?? "", savedAt: a.savedAt, savedBy: a.savedBy, cover: a.draft.coverImage,
      }))} initialStatus={status} />
    </main>
  );
}
