import Link from "next/link";
import Image from "next/image";
import { authorOf, formatDate, readTime, type ArticleFields } from "@/lib/journal/article";
import { isAllowedImageSrc } from "@/lib/journal/content";
import { journal } from "@/data/navigation";
import ArticleBody from "./ArticleBody";

/** One article: back link, category, title, excerpt, byline, cover, body. Public page and studio preview. */
export default function ArticleView({ a, siteHost }: { a: ArticleFields; siteHost: string }) {
  return (
    <article className="jr-article">
      <header className="jr-article-head wrap">
        <Link className="jr-back" href={journal.href}>← Back to Journal</Link>
        {a.category ? <p className="label">{a.category}</p> : null}
        <h1 className="display jr-title">{a.title || "Untitled article"}</h1>
        {a.excerpt ? <p className="lead jr-lede">{a.excerpt}</p> : null}
        <p className="jr-byline">
          <span>By {authorOf(a)}</span>
          {a.publishedAt ? <time dateTime={a.publishedAt}>{formatDate(a.publishedAt)}</time> : <span>Not yet published</span>}
          <span>{readTime(a)} min read</span>
        </p>
      </header>
      {isAllowedImageSrc(a.coverImage) ? (
        <figure className="jr-cover wrap">
          <Image src={a.coverImage} alt={a.coverAlt} width={1600} height={1000} sizes="(max-width: 760px) 95vw, 95vw" preload />
        </figure>
      ) : null}
      <div className="wrap jr-body-wrap"><ArticleBody doc={a.content} siteHost={siteHost} /></div>
    </article>
  );
}
