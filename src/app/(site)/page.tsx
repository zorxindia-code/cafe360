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
import { heroProducts, heroSizes, heroSrcSet } from "@/data/hero-products";
import { moods } from "@/data/featured";
import { byId } from "@/data/menu";
import { pageMetadata } from "@/lib/seo/settings";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("home");

export default function Home() {
  preload(logo.src, { as: "image" });
  // The centre dish and its shadow are the largest things on the first screen: fetched first.
  // The two side dishes are on screen only from 1200px wide (phones and tablets show one dish), so
  // only those screens fetch them early.
  const [first] = heroProducts;
  preload(first.image, { as: "image", imageSrcSet: heroSrcSet(first), imageSizes: heroSizes, fetchPriority: "high" });
  preload(first.shadow, { as: "image", fetchPriority: "high" });
  for (const p of [heroProducts[1], heroProducts[heroProducts.length - 1]])
    preload(p.image, { as: "image", imageSrcSet: heroSrcSet(p), imageSizes: heroSizes, media: "(min-width: 1200px)" });
  return (
    <main id="main">
      <Hero />
      <div className="site">
        <Marquee />
        <WeAre />
        <Mood names={moods.map((m) => byId(m.product).name)} />
        <Reviews />
        <Bento />
        <FinalCta />
        <Visit />
      </div>
    </main>
  );
}
