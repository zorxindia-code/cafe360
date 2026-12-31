/**
 * The site's public address and whether search engines may index it. See docs/seo/launch.md.
 *
 * Address: NEXT_PUBLIC_SITE_URL when set. Otherwise Vercel's production build uses the live domain,
 * https://www.cafe360.ae; other Vercel builds their own address; locally, http://localhost:3360.
 *
 * Indexing:
 *   - Vercel production: open to search engines, unless SITE_INDEXABLE=false (an off switch).
 *   - Vercel preview and development: always closed, whatever the variables say.
 *   - Builds not on Vercel: closed unless SITE_INDEXABLE=true.
 * Either way the address must be a public https one, and asking for indexing without one stops the
 * build rather than publish wrong URLs.
 */
const vercelEnv = process.env.VERCEL_ENV; // "production" | "preview" | "development" | undefined (not on Vercel)
const production = vercelEnv === "production";
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
const url = explicit || (production ? "https://www.cafe360.ae" : vercel ? `https://${vercel}` : "http://localhost:3360");

const wantsIndex = process.env.SITE_INDEXABLE === "true";
const publicAddress = /^https:\/\/(?!localhost|127\.|0\.0\.0\.0)[^/]+$/i.test(url);
if (wantsIndex && !publicAddress)
  throw new Error(`SITE_INDEXABLE=true needs NEXT_PUBLIC_SITE_URL set to the public https domain (got "${explicit ?? ""}").`);

export const site = {
  url,
  /** Open on Vercel production (unless switched off), closed on previews (see above). */
  indexable: publicAddress && (production ? process.env.SITE_INDEXABLE !== "false" : !vercelEnv && wantsIndex),
  name: "CAFE360",
};
/** Shared preview image for links in chats and social posts. */
export const ogImage = { url: "/images/og.png", width: 1200, height: 630, alt: "CAFE360 logo, black on white" };

export const pageMeta = (title: string, description: string, path: string) => ({
  title, description,
  alternates: { canonical: path },
  openGraph: { title: `${title} | CAFE360`, description, url: path, siteName: site.name, type: "website" as const, locale: "en_AE", images: [ogImage] },
});
