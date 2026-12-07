import type { Metadata } from "next";
import SiteChrome from "@/components/layout/SiteChrome";
import NotFoundBody from "@/components/layout/NotFoundBody";

export const metadata: Metadata = { title: "Page not found" };
/** An address that matches no page: shown with the site around it. */
export default function NotFound() {
  return <SiteChrome><NotFoundBody /></SiteChrome>;
}
