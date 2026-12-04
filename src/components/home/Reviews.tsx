import { content } from "@/data/content";
import { reviews } from "@/data/reviews";

/** Receipt-style cards. Shows nothing until a verified review is added. */
export default function Reviews() {
  const list = reviews.filter((r) => r.verified);
  if (!list.length) return null;
  return (
    <section className="reviews wrap" aria-labelledby="reviews-h">
      <h2 id="reviews-h" className="display h-lg">{content.reviews.heading}</h2>
      <ul className="receipts" tabIndex={0} aria-label="Reviews">
        {list.map((r) => <li key={r.quote}><blockquote>{r.quote}</blockquote><p>{r.author}</p><p>{r.source} / {r.date}</p></li>)}
      </ul>
    </section>
  );
}
