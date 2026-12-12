import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleEditor from "@/components/studio/ArticleEditor";
import { requireUser } from "@/lib/journal/auth";
import { getArticle, isId, listArticles } from "@/lib/journal/store";
import { analyzeContext } from "@/lib/seo/audit";
import { readSetting } from "@/lib/seo/settings";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Edit article" };

export default async function Page({ params }: PageProps<"/studio/articles/[id]">) {
  const u = await requireUser("editor");
  const { id } = await params;
  const a = isId(id) ? await getArticle(id) : null;
  if (!a) notFound();
  const [all, redirects, keywords] = await Promise.all([listArticles(), readSetting("redirects"), readSetting("keywords")]);
  const ctx = analyzeContext(all, redirects.map((r) => r.from), a.id);
  return <ArticleEditor key={a.id} initial={a} role={u.role} siteOrigin={site.url} ctx={{ ...ctx, knownPaths: [...ctx.knownPaths!], planned: [...new Set(keywords.filter((k) => k.type !== "label" && (k.target === `article:${a.id}` || k.target === "new-article" || !k.target)).map((k) => k.keyword))] }} />;
}
