import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import ArticleCard from "@/components/journal/ArticleCard";
import ArticleView from "@/components/journal/ArticleView";
import { journal, visit } from "@/data/navigation";
import { articleJsonLd, articlePath, descriptionOf, safeJsonLd, seoTitleOf } from "@/lib/journal/article";
import { articleBySlug, publishedArticles } from "@/lib/journal/public";
import { findRedirect } from "@/lib/seo/redirects";
import { publicRedirects } from "@/lib/seo/settings";
import { site } from "@/lib/site";

/**
 * Every article page is fully static: an article published later is rendered completely on its first
 * visit before anything is sent, so an address with no article answers with a real 404.
 */
export const ensureStatic = "navigation";

/** Published articles are built ahead; one published later is rendered on its first visit and kept. */
export async function generateStaticParams() {
  const all = await publishedArticles();
  // Cache Components needs at least one entry; this one matches no article and is a 404
  return all.length ? all.map((a) => ({ slug: a.slug })) : [{ slug: "no-articles-yet" }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const a = await articleBySlug((await params).slug);
  if (!a) return { title: "Article not found" };
  const path = articlePath(a.slug);
  const image = a.ogImage || a.coverImage;
  const description = descriptionOf(a);
  return {
    title: seoTitleOf(a),
    description,
    alternates: { canonical: a.canonical || path },
    openGraph: {
      type: "article", url: path, siteName: site.name, locale: "en_AE", title: a.ogTitle || seoTitleOf(a), description: a.ogDescription || description,
      publishedTime: a.publishedAt, modifiedTime: a.updatedAt, section: a.category || undefined,
      images: image ? [{ url: image, alt: a.coverAlt }] : undefined,
    },
    twitter: { card: "summary_large_image", title: a.ogTitle || seoTitleOf(a), description: a.ogDescription || description, images: image ? [image] : undefined },
    ...(a.noindex && site.indexable ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function Page({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const a = await articleBySlug(slug);
  if (!a) {
    // An old address of a moved article, or one redirected in the studio
    const r = findRedirect(await publicRedirects(), `/blog/${slug}`);
    if (r) (r.permanent ? permanentRedirect : redirect)(r.to);
    notFound();
  }
  const all = await publishedArticles();
  // Up to three more: the same category first, then the newest
  const others = all.filter((x) => x.id !== a.id);
  const related = [...others.filter((x) => a.category && x.category === a.category), ...others.filter((x) => !a.category || x.category !== a.category)].slice(0, 3);
  return (
    <main id="main" className="page journal jr-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd(a, site.url)) }} />
      <ArticleView a={a} siteHost={new URL(site.url).host} />
      <aside className="wrap jr-after" aria-label="More from CAFE360">
        <div className="jr-after-cta">
          <p className="display">ENJOYED THE READ?</p>
          <div><Link className="btn" href={visit.href}>{visit.label}</Link><Link className="btn btn-line" href={journal.href}>All Journal stories</Link></div>
        </div>
        {related.length > 0 && (
          <section aria-labelledby="jr-more" className="jr-more">
            <h2 id="jr-more" className="display h-md">MORE FROM THE JOURNAL</h2>
            <div className={`jr-grid jr-grid-${related.length}`}>{related.map((r) => <ArticleCard key={r.id} a={r} />)}</div>
          </section>
        )}
      </aside>
    </main>
  );
}
