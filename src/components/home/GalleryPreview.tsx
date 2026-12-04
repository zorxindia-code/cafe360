"use client";
import Link from "next/link";
import { gsap, useMotion } from "@/lib/gsap";
import { content } from "@/data/content";
import { galleryById } from "@/data/gallery";
import GalleryImage from "@/components/gallery/GalleryImage";

const columns = [["pancake-french-toast", "close-matcha"], ["close-acai", "close-slaw"], ["st-lights", "close-mystic", "close-flatwhite"], ["close-iced-matcha", "pastry-chocolate-muffin"]];

export default function GalleryPreview() {
  const ref = useMotion<HTMLElement>((root, { reduced, wide }) => {
    if (reduced || !wide) return;
    root.querySelectorAll(".g-col").forEach((el, i) => gsap.fromTo(el, { y: i % 2 ? 90 : 20 }, { y: i % 2 ? -70 : -10, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true } }));
  });
  return (
    <section className="gprev wrap" ref={ref} aria-labelledby="gprev-h">
      <div className="gprev-head">
        <h2 id="gprev-h" className="display h-lg">{content.gallery.heading}</h2>
        <Link className="btn" href="/gallery">View Gallery</Link>
      </div>
      <div className="g-cols">
        {columns.map((col, i) => <div className="g-col" key={i}>{col.map((id) => <GalleryImage key={id} item={galleryById(id)} sizes="(max-width:760px) 48vw, 24vw" />)}</div>)}
      </div>
    </section>
  );
}
