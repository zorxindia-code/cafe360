import type { Metadata } from "next";
import { preload } from "react-dom";
import Hero from "@/components/landing/Hero";
import Marquee from "@/components/home/Marquee";
import WeAre from "@/components/home/WeAre";
import Bento from "@/components/home/Bento";
import Mood from "@/components/home/Mood";
import Reviews from "@/components/home/Reviews";
import FinalCta from "@/components/home/FinalCta";
import Visit from "@/components/home/Visit";
import { logo } from "@/lib/brand";
import { heroProducts } from "@/data/hero-products";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  preload(logo.src, { as: "image" });
  for (const p of [heroProducts[0], heroProducts[1], heroProducts[heroProducts.length - 1]])
    preload(p.image, { as: "image", imageSrcSet: `${p.imageSmall} 640w, ${p.image} ${p.width}w`, imageSizes: "(max-width: 600px) 100vw, 50vw" });
  return (
    <main id="main">
      <Hero />
      <div className="site">
        <Marquee />
        <WeAre />
        <Mood />
        <Reviews />
        <Bento />
        <FinalCta />
        <Visit />
      </div>
    </main>
  );
}
