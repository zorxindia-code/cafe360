import type { Metadata, Viewport } from "next";
import { fontKit } from "@/lib/fonts";
import { palette } from "@/lib/palette";
import { ogImage, site } from "@/lib/site";
import Loader from "@/components/layout/Loader";
import SmoothScroll from "@/components/layout/SmoothScroll";
import SiteNav from "@/components/layout/SiteNav";
import Footer from "@/components/layout/Footer";
import "./globals.css";

const description = "CAFE360: good food, good coffee, good mood. See the menu, the gallery and how to visit.";
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "CAFE360", template: "%s | CAFE360" },
  description,
  openGraph: { title: "CAFE360", description, url: "/", siteName: site.name, type: "website", images: [ogImage] },
  twitter: { card: "summary_large_image" },
  robots: site.indexable ? undefined : { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: palette[0].hex, viewportFit: "cover" };

// The palette file is the only place colours are defined
const tokens = Object.fromEntries(palette.map((p) => [`--c-${p.name.split(" ")[1].toLowerCase()}`, p.hex]));

// Runs before the first paint: covers the page, then fetches the fonts without blocking it.
// media="print" keeps the stylesheet from holding back scripts (Safari waits for pending sheets).
// The timer lifts the cover even if the rest of the scripts never run.
const boot = `(function(d){var h=d.documentElement;h.dataset.loading="";setTimeout(function(){delete h.dataset.loading},10000);var l=d.createElement("link");l.rel="stylesheet";l.media="print";l.href="${fontKit}";l.onload=function(){l.media="all";l.dataset.ready=""};l.onerror=function(){l.dataset.ready=""};d.head.appendChild(l)})(document)`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://p.typekit.net" />
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <noscript><link rel="stylesheet" href={fontKit} /></noscript>
      </head>
      <body style={tokens}>
        <Loader />
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll />
        <SiteNav />
        {children}
        <Footer />
      </body>
    </html>
  );
}
