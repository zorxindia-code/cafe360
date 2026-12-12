import type { Metadata } from "next";
import MenuFromUrl from "@/components/menu/MenuBrowser";
import { content } from "@/data/content";
import { pageMetadata } from "@/lib/seo/settings";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("menu");
export default function Page() {
  return (
    <main id="main" className="page wrap page-menu">
      <MenuFromUrl heading={content.menu.heading} sub={content.menu.sub} />
    </main>
  );
}
