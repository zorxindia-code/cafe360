import type { Metadata } from "next";
import Link from "next/link";
import Visit from "@/components/home/Visit";
import { pageMetadata } from "@/lib/seo/settings";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("visit");
export default function Page() {
  return <main id="main" className="page page-visit"><Visit as="h1" /><div className="wrap"><Link className="btn btn-line" href="/menu">See the menu first</Link></div></main>;
}
