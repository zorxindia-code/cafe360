import "server-only";
import { shown } from "@/data/locations";
import { menu } from "@/data/menu";
import { logo } from "@/lib/brand";
import { business } from "@/lib/seo/settings";
import { ogImage, site } from "@/lib/site";

/**
 * Structured data (schema.org JSON-LD) for search engines, built from the business details the site
 * shows (src/data/locations.ts, with any changes saved in the studio's Local SEO screen) and the
 * menu, so it can never disagree with what the page shows.
 *
 * Social profiles (sameAs) appear only once they are entered in the studio. The Google Business
 * Profile is left out until the listing is officially rebranded. Nothing here is guessed.
 */
export async function structuredData() {
  const { info, branch: b, socials } = await business();
  const prices = menu.map((p) => p.price).filter((n) => Number.isFinite(n) && n > 0);
  const priceRange = prices.length ? `AED ${Math.min(...prices)}–${Math.max(...prices)}` : undefined;
  const phone = shown(b.phone)?.replace(/\s+/g, "");
  const email = shown(b.email) ?? undefined;
  const cafe = `${site.url}/#cafe`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CafeOrCoffeeShop",
        "@id": cafe,
        name: site.name,
        url: site.url,
        ...(info.description ? { description: info.description } : {}),
        logo: `${site.url}${logo.src}`,
        image: `${site.url}${ogImage.url}`,
        ...(phone ? { telephone: phone } : {}),
        ...(email ? { email } : {}),
        servesCuisine: ["Breakfast", "Coffee", "Smoothies", "Juices", "Sandwiches"],
        ...(priceRange ? { priceRange } : {}),
        currenciesAccepted: "AED",
        menu: `${site.url}/menu`,
        // The confirmed address: plus code and street, community, city, country
        address: { "@type": "PostalAddress", streetAddress: info.streetAddress, addressLocality: "Dubai", addressRegion: "Dubai", addressCountry: "AE" },
        geo: { "@type": "GeoCoordinates", latitude: 25.1497789, longitude: 55.2944217 },
        // Every day (confirmed 7:00 AM to 11:00 PM unless changed in the studio)
        openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: info.opens, closes: info.closes }],
        ...(socials.length ? { sameAs: socials.map((s) => s.url) } : {}),
      },
      { "@type": "WebSite", "@id": `${site.url}/#website`, name: site.name, url: site.url, inLanguage: "en-AE", publisher: { "@id": cafe } },
    ],
  };
}
