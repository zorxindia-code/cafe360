import type { Metadata } from "next";
import { preload } from "react-dom";
import Hero from "@/components/landing/Hero";
import Marquee from "@/components/home/Marquee";
import BrandIntro from "@/components/home/BrandIntro";
import Bento from "@/components/home/Bento";
import MenuShowcase from "@/components/home/MenuShowcase";
import Stages from "@/components/home/Stages";
import Discovery from "@/components/home/Discovery";
import Reviews from "@/components/home/Reviews";
import GalleryPreview from "@/components/home/GalleryPreview";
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
        <BrandIntro />
        <Bento />
        <MenuShowcase />
        <Stages />
        <Discovery />
        <Reviews />
        <GalleryPreview />
        <FinalCta />
        <Visit />
      </div>
    </main>
  );
}
