import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleView from "@/components/journal/ArticleView";
import { STATUS_LABEL } from "@/lib/journal/article";
import { requireUser } from "@/lib/journal/auth";
import { previewArticle } from "@/lib/journal/store";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false, nocache: true } };

/** The saved draft exactly as the Journal will show it. Signed-in users only; never indexed. */
export default async function Page({ params }: PageProps<"/studio/articles/[id]/preview">) {
  await requireUser("editor");
  const { id } = await params;
  const a = /^[0-9a-f]{24}$/.test(id) ? await previewArticle(id) : null;
  if (!a) notFound();
  return (
    <>
      <div className="sd-preview-bar" role="status">
        <span><strong>Preview</strong> of the saved draft · {STATUS_LABEL[a.status]} · not what visitors see until it is published</span>
        <Link href={`/studio/articles/${a.id}`}>Back to the editor</Link>
      </div>
      <main className="page journal jr-page sd-preview"><ArticleView a={a.fields} siteHost={new URL(site.url).host} /></main>
    </>
  );
}
