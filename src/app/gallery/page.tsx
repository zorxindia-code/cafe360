import type { Metadata } from "next";
import GalleryBrowser from "@/components/gallery/GalleryBrowser";
import { content } from "@/data/content";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta("Gallery", "Photos of the food, drinks and café at CAFE360.", "/gallery");
export default function Page() {
  return <main id="main" className="page wrap"><h1 className="display h-xl">{content.gallery.heading}</h1><GalleryBrowser /></main>;
}
