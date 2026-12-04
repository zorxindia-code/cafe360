import type { Metadata } from "next";
import Link from "next/link";
import Visit from "@/components/home/Visit";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta("Locations", "Find CAFE360 at Muscat St, Nad Al Sheba 1, Dubai. Open 7:00 AM to 11:00 PM. Phone +971 55 683 8426.", "/locations");
export default function Page() {
  return <main id="main" className="page page-visit"><Visit as="h1" /><div className="wrap"><Link className="btn btn-line" href="/menu">See the menu first</Link></div></main>;
}
