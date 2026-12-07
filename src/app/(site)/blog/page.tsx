import type { Metadata } from "next";
import Link from "next/link";
import ArticleCard from "@/components/journal/ArticleCard";
import { menu, story } from "@/data/navigation";
import { publishedArticles } from "@/lib/journal/public";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta(
  "Journal",
  "Stories from CAFE360 in Nad Al Sheba 1, Dubai: café culture, specialty coffee, breakfast and brunch, and everyday moments.",
  "/blog",
);

/**
 * The Journal. Only published articles, newest first: the first large, the rest in a grid. With
 * none yet it says so plainly, without placeholders.
 */
export default async function Page() {
  const all = await publishedArticles();
  const [first, ...rest] = all;
  return (
    <main id="main" className="page journal">
      <header className="jr-head wrap">
        <h1 className="display jr-h1">JOURNAL</h1>
        <p className="lead">A little more than what’s on the table. Discover café culture, fresh perspectives and everyday stories from CAFE360.</p>
      </header>
      {first ? (
        <div className="wrap">
          <ArticleCard a={first} featured eager />
          {rest.length > 0 && <div className={`jr-grid jr-grid-${Math.min(rest.length, 3)}`}>{rest.map((a) => <ArticleCard key={a.id} a={a} />)}</div>}
        </div>
      ) : (
        <div className="wrap jr-empty">
          <p className="display">THE FIRST STORIES ARE ON THEIR WAY.</p>
          <p>Until then, there is plenty on the table.</p>
          <div className="jr-empty-cta"><Link className="btn" href={menu.href}>See the menu</Link><Link className="btn btn-line" href={story.href}>Read our story</Link></div>
        </div>
      )}
    </main>
  );
}
