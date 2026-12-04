import type { Metadata } from "next";
import Link from "next/link";
import GalleryImage from "@/components/gallery/GalleryImage";
import Icon from "@/components/Icon";
import { content } from "@/data/content";
import { galleryById } from "@/data/gallery";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta("Our Story", "What CAFE360 is about: good food, good mood, full circle.", "/about");
export default function Page() {
  const { intro, stages } = content;
  return (
    <main id="main" className="page">
      <div className="wrap">
        <p className="label">{intro.label}</p>
        <h1 className="display h-xl">{intro.heading.map((l) => <span key={l} className="block">{l} </span>)}</h1>
      </div>
      <div className="wrap about-a">
        <GalleryImage item={galleryById("pancake-pistachio")} sizes="(max-width:760px) 100vw, 58vw" eager />
        <div><p className="lead">{intro.body}</p><ul className="intro-hi">{intro.highlights.map((h) => <li key={h.title}><Icon name={h.icon} />{h.title}</li>)}</ul></div>
      </div>
      <div className="about-band"><div className="wrap"><p className="display h-xl">COME HUNGRY.<br />LEAVE HAPPY.</p></div></div>
      <div className="wrap about-b">
        <ol>{stages.steps.map((s) => <li key={s.n}><span>{s.n}</span><h2 className="display h-md">{s.title}</h2><p>{s.text}</p></li>)}</ol>
        <div className="about-pair"><GalleryImage item={galleryById("close-green")} sizes="(max-width:760px) 48vw, 24vw" /><GalleryImage item={galleryById("close-matcha")} sizes="(max-width:760px) 48vw, 24vw" /></div>
      </div>
      <div className="wrap about-end"><Link className="btn" href="/menu">Explore Full Menu</Link><Link className="btn btn-line" href="/locations">Visit CAFE360</Link></div>
    </main>
  );
}
