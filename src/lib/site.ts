/**
 * The site's public address and whether search engines may index it. See docs/seo/launch.md.
 *
 * Address: NEXT_PUBLIC_SITE_URL when set (the verified production domain). Otherwise on Vercel the
 * project's production domain, else the deployment's own address; locally, http://localhost:3360.
 *
 * Indexing is off unless ALL of these hold, so a preview or a half-configured build can never be
 * opened to search engines by accident:
 *   - SITE_INDEXABLE=true (set only for the approved launch),
 *   - NEXT_PUBLIC_SITE_URL is set to a public https address,
 *   - the build is Vercel's production environment (or not on Vercel at all).
 * Asking for indexing without a proper address stops the build rather than publish wrong URLs.
 */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
const url = explicit || (vercel ? `https://${vercel}` : "http://localhost:3360");

const wantsIndex = process.env.SITE_INDEXABLE === "true";
const publicAddress = !!explicit && /^https:\/\/(?!localhost|127\.|0\.0\.0\.0)[^/]+$/i.test(explicit);
const productionBuild = !process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production";
if (wantsIndex && !publicAddress)
  throw new Error(`SITE_INDEXABLE=true needs NEXT_PUBLIC_SITE_URL set to the public https domain (got "${explicit ?? ""}").`);

export const site = {
  url,
  /** Search engines are kept out until the approved launch (see above). */
  indexable: wantsIndex && publicAddress && productionBuild,
  name: "CAFE360",
};
/** Shared preview image for links in chats and social posts. */
export const ogImage = { url: "/images/og.png", width: 1200, height: 630, alt: "CAFE360 logo, black on white" };

export const pageMeta = (title: string, description: string, path: string) => ({
  title, description,
  alternates: { canonical: path },
  openGraph: { title: `${title} | CAFE360`, description, url: path, siteName: site.name, type: "website" as const, locale: "en_AE", images: [ogImage] },
});
