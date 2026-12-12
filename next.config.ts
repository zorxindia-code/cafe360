import type { NextConfig } from "next";
import { site } from "./src/lib/site";

// Pictures and textures in /public keep their names when replaced, so they are cached for a day and
// then refreshed in the background (a week at most), rather than marked immutable.
const assetCache = { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" };

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Journal image uploads in the studio (at most 4 MB each, lib/journal/media.ts)
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The café has one address, so its page is VISIT US. The old address keeps working.
  async redirects() {
    return [
      { source: "/locations", destination: "/visit-us", permanent: true },
      // The SEO Studio's dashboard lives at /studio (sign-in required there)
      { source: "/seo-studio", destination: "/studio", permanent: false },
      { source: "/seo-studio/:path*", destination: "/studio/:path*", permanent: false },
    ];
  },
  async headers() {
    return [
      { source: "/images/:path*", headers: [assetCache] },
      { source: "/textures/:path*", headers: [assetCache] },
      // Before the approved launch, every response (pages, images, files) tells search engines to
      // stay out, in addition to the pages' robots meta and robots.txt (src/lib/site.ts)
      ...(site.indexable ? [] : [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }]),
    ];
  },
};

export default nextConfig;
