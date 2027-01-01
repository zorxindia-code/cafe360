import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
export default function robots(): MetadataRoute.Robots {
  // The studio and the CRMS are never for search engines, before or after launch
  return site.indexable ? { rules: { userAgent: "*", allow: "/", disallow: ["/studio", "/seo-studio", "/crms"] }, sitemap: `${site.url}/sitemap.xml` } : { rules: { userAgent: "*", disallow: "/" } };
}
