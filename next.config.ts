import type { NextConfig } from "next";
import { site } from "./src/lib/site";

// Pictures and textures in /public keep their names when replaced, so they are cached for a day and
// then refreshed in the background (a week at most), rather than marked immutable.
const assetCache = { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" };

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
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
