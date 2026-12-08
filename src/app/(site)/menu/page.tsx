import type { Metadata } from "next";
import MenuFromUrl from "@/components/menu/MenuBrowser";
import { content } from "@/data/content";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta("Menu", "Bowls, pancakes, sandwiches, coffee, juices and smoothies at CAFE360, with prices in AED.", "/menu");
export default function Page() {
  return (
    <main id="main" className="page wrap page-menu">
      <MenuFromUrl heading={content.menu.heading} sub={content.menu.sub} />
    </main>
  );
}
