/**
 * The site's public address. On Vercel it comes from the project's production domain
 * (or the preview address) automatically; set NEXT_PUBLIC_SITE_URL to override it.
 */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
const url = (process.env.NEXT_PUBLIC_SITE_URL ?? (vercel ? `https://${vercel}` : "http://localhost:3360")).replace(/\/$/, "");

export const site = {
  url,
  /** Search engines are kept out until SITE_INDEXABLE=true is set for an approved launch. */
  indexable: process.env.SITE_INDEXABLE === "true",
  name: "CAFE360",
};
/** Shared preview image for links in chats and social posts. */
export const ogImage = { url: "/images/og.png", width: 1200, height: 630, alt: "CAFE360" };

export const pageMeta = (title: string, description: string, path: string) => ({
  title, description,
  alternates: { canonical: path },
  openGraph: { title: `${title} | CAFE360`, description, url: path, siteName: site.name, type: "website" as const, locale: "en", images: [ogImage] },
});
