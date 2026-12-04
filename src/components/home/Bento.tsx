"use client";
import { gsap, useMotion } from "@/lib/gsap";
import { byId } from "@/data/menu";
import { galleryById } from "@/data/gallery";
import GalleryImage from "@/components/gallery/GalleryImage";
import Cutout from "@/components/menu/Cutout";
import Icon, { type IconName } from "@/components/Icon";

const photo = (id: string) => <GalleryImage className="b-photo" item={galleryById(id)} sizes="(max-width:760px) 50vw, 48vw" />;
const pattern: IconName[] = ["cup", "fork", "leaf", "bowl", "bite", "ring", "fork", "cup", "bowl"];

export default function Bento() {
  const ref = useMotion<HTMLElement>((root, { reduced }) => {
    if (reduced) return;
    gsap.from(root.querySelectorAll(".b"), { clipPath: "inset(100% 0% 0% 0%)", duration: 0.8, stagger: { each: 0.07, from: "start" }, ease: "power3.inOut", clearProps: "clipPath", scrollTrigger: { trigger: root, start: "top 72%" } });
    root.querySelectorAll(".b-photo").forEach((el) => gsap.fromTo(el, { scale: 1.16 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }));
    root.querySelectorAll<HTMLElement>("[data-shift]").forEach((el) => gsap.fromTo(el, { xPercent: Number(el.dataset.shift) }, { xPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "center center", scrub: true } }));
    gsap.to(root.querySelector(".b-ring"), { rotate: 360, transformOrigin: "50% 50%", ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true } });
  });
  return (
    <section className="bento wrap" ref={ref} aria-label="Good food, good mood">
      <div className="b b-dig"><p className="display" data-shift="-12">DIG IN.</p></div>
      <div className="b b-feta">{photo("close-feta")}</div>
      <div className="b b-mood"><p className="display">GOOD<br />FOOD.<br />GOOD<br />MOOD.</p><Icon name="cup" /></div>
      <div className="b b-360">
        <svg className="b-ring" viewBox="0 0 200 200" aria-hidden><circle cx="100" cy="100" r="88" fill="none" stroke="#000" strokeWidth="13" strokeDasharray="500 53" /></svg>
        <p className="display">360°</p>
      </div>
      <div className="b b-chicken">{photo("close-chicken")}</div>
      <div className="b b-bite"><p className="display">FIRST BITE.<br />THEN SECONDS.</p></div>
      <div className="b b-icons" aria-hidden>{pattern.map((n, i) => <Icon key={i} name={n} />)}</div>
      <div className="b b-cup"><Cutout product={byId("flat-white")} sizes="(max-width:760px) 50vw, 24vw" alt="Flat white with latte art" /></div>
      <div className="b b-muffins">{photo("st-muffins")}</div>
      <div className="b b-happy"><p className="display" data-shift="8">COME HUNGRY.<br />LEAVE HAPPY.</p><Cutout product={byId("detox-me-later-glow-bowl")} sizes="(max-width:760px) 60vw, 30vw" alt="Fruit bowl with pomegranate, banana and berries" /></div>
    </section>
  );
}
