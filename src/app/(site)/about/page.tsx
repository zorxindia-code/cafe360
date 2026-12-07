import type { Metadata } from "next";
import Link from "next/link";
import GalleryImage from "@/components/gallery/GalleryImage";
import BentoVideo from "@/components/home/BentoVideo";
import StoryMotion from "@/components/story/StoryMotion";
import { content } from "@/data/content";
import { galleryById } from "@/data/gallery";
import { branches, shown } from "@/data/locations";
import { menu, visit } from "@/data/navigation";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta(
  "Our Story",
  "CAFE360 is a modern wellness café in Nad Al Sheba 1, Dubai: specialty coffee, breakfast and brunch, and a work-friendly, pet-friendly space for everyday moments.",
  "/about",
);

/** Lines of a heading, each in its own window so it can rise into view (StoryMotion). */
const Lines = ({ lines, outline }: { lines: readonly string[]; outline?: number }) =>
  lines.map((l, i) => <span key={l} className={`st-line${i === outline ? " st-outline" : ""}`}><span>{l}</span>{" "}</span>);

/** The food tiles: original photos, each opening the menu at its category. */
const food = [
  { area: "brunch", label: "Breakfast & brunch", cat: "fresh-start", img: { src: "/images/gallery/avacado-toast-poached-eggs-f2.webp", small: "/images/gallery/avacado-toast-poached-eggs-f2-640.webp", w: 1400, h: 1008, alt: "Avocado toast with poached eggs and salad on a round board" } },
  { area: "coffee", label: "Specialty coffee", cat: "hot-beverages", img: { src: "/images/gallery/close-flatwhite.webp", w: 558, h: 279, alt: "Flat white latte art, close up" } },
  { area: "bowls", label: "Smoothies & acai bowls", cat: "smoothies", img: { src: "/images/gallery/close-acai.webp", small: "/images/gallery/close-acai-640.webp", w: 648, h: 648, alt: "Acai bowl with banana, strawberries and blueberries, close up" } },
  { area: "juice", label: "Fresh juices", cat: "fresh-juices", cut: true, img: { src: "/images/menu/juice-watermelon.webp", w: 387, h: 355, alt: "Watermelon juice with ice" } },
  { area: "sand", label: "Sandwiches", cat: "sandwiches", cut: true, img: { src: "/images/menu/sandwich-halloumi-avocado-new.webp", w: 900, h: 313, alt: "Halloumi and avocado sandwich" } },
  { area: "sweet", label: "Sweet treats", cat: "fresh-start", img: { src: "/images/gallery/pancake-nutella.webp", small: "/images/gallery/pancake-nutella-640.webp", w: 1400, h: 1008, alt: "Nutella pancakes with berries" } },
] as const;

export default function Page() {
  const s = content.story;
  const address = shown(branches[0].address);
  const directions = shown(branches[0].directionsUrl);
  return (
    <main id="main" className="page story">
      <StoryMotion>
        {/* 01 Introduction */}
        <section className="st-intro wrap" aria-labelledby="st-h1">
          <p className="label">{s.label}</p>
          <h1 id="st-h1" className="display st-h1" data-lines><Lines lines={s.heading} outline={1} /></h1>
          <figure className="st-intro-img" data-wipe>
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP */}
            <img data-par src="/images/bento/acai-woman.webp" srcSet="/images/bento/acai-woman-640.webp 640w, /images/bento/acai-woman.webp 1086w" sizes="(max-width: 760px) 92vw, 34vw" width={1086} height={1448} alt="Smiling woman in red sportswear holding an acai bowl" fetchPriority="high" />
          </figure>
          <div className="st-intro-copy">
            <p className="lead">{s.lead}</p>
            <p>{s.body}</p>
          </div>
        </section>

        {/* 02 The idea */}
        <section className="st-idea" aria-labelledby="st-idea-h">
          <div className="wrap">
            <div className="st-head">
              <p className="label">{s.idea.label}</p>
              <h2 id="st-idea-h" className="display h-lg" data-lines><Lines lines={[s.idea.heading]} /></h2>
              <p className="st-head-text">{s.idea.text}</p>
            </div>
            <ol className="st-values">
              {s.idea.values.map((v, i) => (
                <li key={v.word} data-rise>
                  <span className="st-num">0{i + 1}</span>
                  {/* eslint-disable-next-line @next/next/no-img-element -- the approved line icons */}
                  <img className="st-icon" src={`/images/brand-values/${v.icon}-friendly.png`} width={378} height={525} alt="" loading="lazy" />
                  <h3 className="display"><span>{v.word}</span> <span className="st-outline">FRIENDLY</span></h3>
                  <p>{v.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 03 Food and coffee */}
        <section className="st-food wrap" aria-labelledby="st-food-h">
          <div className="st-head st-head-row">
            <div>
              <p className="label">{s.food.label}</p>
              <h2 id="st-food-h" className="display h-lg" data-lines><Lines lines={[s.food.heading]} /></h2>
            </div>
            <div className="st-head-side">
              <p>{s.food.text}</p>
              <Link className="btn" href={menu.href}>{s.food.button}</Link>
            </div>
          </div>
          <ul className="st-plates">
            {food.map((f) => (
              <li key={f.area} className={`st-tile st-${f.area}${"cut" in f ? " st-cut" : ""}`} data-wipe>
                <Link href={`${menu.href}?category=${f.cat}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP */}
                  <img
                    data-par={"cut" in f ? undefined : ""} src={f.img.src} srcSet={"small" in f.img ? `${f.img.small} 640w, ${f.img.src} ${f.img.w}w` : undefined}
                    sizes={f.area === "brunch" ? "(max-width: 760px) 92vw, 46vw" : "(max-width: 760px) 46vw, 24vw"}
                    width={f.img.w} height={f.img.h} alt={f.img.alt} loading="lazy" decoding="async"
                  />
                  <span className="st-tag">{f.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 04 The café */}
        <section className="st-space wrap" aria-labelledby="st-space-h">
          <div className="st-film" data-wipe>
            <BentoVideo className="st-video" label="Latte art being poured and French toast being plated at CAFE360" />
          </div>
          <div className="st-space-main">
            <p className="label">{s.space.label}</p>
            <h2 id="st-space-h" className="display h-lg" data-lines><Lines lines={[s.space.heading]} /></h2>
            <p className="lead">{s.space.text}</p>
            <div className="st-strips">
              <figure data-wipe><GalleryImage item={galleryById("st-lights")} sizes="(max-width: 760px) 92vw, 56vw" /></figure>
              <figure data-wipe><GalleryImage item={galleryById("st-muffins")} sizes="(max-width: 760px) 92vw, 56vw" /></figure>
            </div>
          </div>
        </section>

        {/* 05 Find us */}
        <section className="st-meet wrap" aria-labelledby="st-meet-h">
          <p className="label">{s.meet.label}</p>
          <h2 id="st-meet-h" className="display h-xl" data-lines><Lines lines={s.meet.heading} outline={1} /></h2>
          <div className="st-meet-row">
            {address && <address>{address}</address>}
            <div className="st-meet-cta">
              <Link className="btn" href={visit.href}>{visit.label}</Link>
              {directions && <a className="btn btn-line" href={directions} target="_blank" rel="noopener">Get directions</a>}
            </div>
          </div>
        </section>
      </StoryMotion>
    </main>
  );
}
