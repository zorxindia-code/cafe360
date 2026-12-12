import type { MetadataRoute } from "next";
import { articlePath } from "@/lib/journal/article";
import { publishedArticles } from "@/lib/journal/public";
import { noindexPaths } from "@/lib/seo/settings";
import { site } from "@/lib/site";

/** The public pages and every published, indexable Journal article whose canonical address is its own. Drafts, unpublished and archived articles, the studio and pages marked noindex are never listed. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const hidden = await noindexPaths();
  const pages = ["", "/menu", "/about", "/blog", "/visit-us"].filter((p) => !hidden.has(p || "/")).map((p) => ({ url: site.url + p, changeFrequency: "monthly" as const, priority: p ? 0.8 : 1 }));
  const articles = (await publishedArticles())
    .filter((a) => !a.noindex)
    .filter((a) => !a.canonical || a.canonical === `${site.url}${articlePath(a.slug)}`)
    .map((a) => ({ url: `${site.url}${articlePath(a.slug)}`, lastModified: a.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 }));
  return [...pages, ...articles];
}
