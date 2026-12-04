import type { Metadata } from "next";
import Link from "next/link";
import Visit from "@/components/home/Visit";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta("Locations", "Where to find CAFE360. Visit details are being confirmed.", "/locations");
export default function Page() {
  return <main id="main" className="page page-visit"><Visit as="h1" /><div className="wrap"><Link className="btn btn-line" href="/menu">See the menu first</Link></div></main>;
}
