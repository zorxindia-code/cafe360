import type { Metadata } from "next";
import { Suspense } from "react";
import MenuFromUrl, { MenuBrowser } from "@/components/menu/MenuBrowser";
import { content } from "@/data/content";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta("Menu", "Bowls, pancakes, sandwiches, coffee, juices and smoothies at CAFE360, with prices in AED.", "/menu");
export default function Page() {
  return (
    <main id="main" className="page wrap">
      <h1 className="display h-xl">{content.menu.heading}</h1>
      <p className="lead">{content.menu.sub}</p>
      <Suspense fallback={<MenuBrowser cat="" />}><MenuFromUrl /></Suspense>
    </main>
  );
}
