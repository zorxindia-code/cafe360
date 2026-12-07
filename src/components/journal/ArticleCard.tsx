import Link from "next/link";
import Image from "next/image";
import { articlePath, formatDate, type PublicArticle } from "@/lib/journal/article";
import { isAllowedImageSrc } from "@/lib/journal/content";

/** An article on the Journal: photo, category and date, title, excerpt. `featured` is the large first one. */
export default function ArticleCard({ a, featured, eager }: { a: PublicArticle; featured?: boolean; eager?: boolean }) {
  const H = featured ? "h2" : "h3";
  return (
    <article className={`jr-card${featured ? " jr-featured" : ""}`}>
      <Link href={articlePath(a.slug)} className="jr-card-link">
        <div className="jr-card-img">
          {isAllowedImageSrc(a.coverImage) ? (
            <Image src={a.coverImage} alt={a.coverAlt} fill sizes={featured ? "(max-width: 760px) 95vw, 60vw" : "(max-width: 760px) 95vw, 31vw"} preload={eager} loading={eager ? undefined : "lazy"} />
          ) : null}
        </div>
        <div className="jr-card-text">
          <p className="jr-meta">{a.category ? <span>{a.category}</span> : null}<time dateTime={a.publishedAt}>{formatDate(a.publishedAt)}</time></p>
          <H className="display jr-card-title">{a.title}</H>
          {a.excerpt ? <p className="jr-excerpt">{a.excerpt}</p> : null}
          <span className="jr-read">Read the story</span>
        </div>
      </Link>
    </article>
  );
}
