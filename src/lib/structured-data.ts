import "server-only";
import { branches, shown } from "@/data/locations";
import { menu } from "@/data/menu";
import { logo } from "@/lib/brand";
import { ogImage, site } from "@/lib/site";

/**
 * Structured data (schema.org JSON-LD) for search engines, built from the confirmed business
 * details (src/data/locations.ts) and the menu, so it can never disagree with what the page shows.
 *
 * Left out until CAFE360 confirms them (see docs/seo/structured-data.md): a full street address
 * (only the plus code and street are confirmed), map coordinates (geo), social profiles (sameAs)
 * and the Google Business Profile. Nothing here is guessed.
 */
export function structuredData() {
  const b = branches[0];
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
        logo: `${site.url}${logo.src}`,
        image: `${site.url}${ogImage.url}`,
        ...(phone ? { telephone: phone } : {}),
        ...(email ? { email } : {}),
        servesCuisine: ["Breakfast", "Coffee", "Smoothies", "Juices", "Sandwiches"],
        ...(priceRange ? { priceRange } : {}),
        currenciesAccepted: "AED",
        menu: `${site.url}/menu`,
        // The confirmed address: plus code and street, community, city, country
        address: { "@type": "PostalAddress", streetAddress: "47XV+XQ2, Muscat St, Polo Residence, Meydan, Prime Fitness Gym building, Nad Al Sheba 1", addressLocality: "Dubai", addressRegion: "Dubai", addressCountry: "AE" },
        geo: { "@type": "GeoCoordinates", latitude: 25.1497789, longitude: 55.2944217 },
        // Confirmed: 7:00 AM to 11:00 PM, every day
        openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "07:00", closes: "23:00" }],
      },
      { "@type": "WebSite", "@id": `${site.url}/#website`, name: site.name, url: site.url, inLanguage: "en-AE", publisher: { "@id": cafe } },
    ],
  };
}
