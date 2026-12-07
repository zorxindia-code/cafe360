import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleEditor from "@/components/studio/ArticleEditor";
import { requireUser } from "@/lib/journal/auth";
import { getArticle } from "@/lib/journal/store";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Edit article" };

export default async function Page({ params }: PageProps<"/studio/articles/[id]">) {
  const u = await requireUser("editor");
  const { id } = await params;
  const a = /^[0-9a-f]{24}$/.test(id) ? await getArticle(id) : null;
  if (!a) notFound();
  return <ArticleEditor initial={a} canPublish={u.role === "publisher"} siteOrigin={site.url} />;
}
