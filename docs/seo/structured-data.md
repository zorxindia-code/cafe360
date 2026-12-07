# CAFE360 structured data (JSON-LD)

The JSON-LD is generated in `src/lib/structured-data.ts` and added to every page by `src/app/layout.tsx`. Its sources are:
- the business details CAFE360 confirmed on 4 December 2026 (`src/data/locations.ts`);
- the public menu (`src/data/menu.ts`).

## What is published now

**`CafeOrCoffeeShop`**, with `@id` `<site>/#cafe`:

| Property | Value | Source |
|---|---|---|
| name, url | CAFE360, the site address | `site.ts` |
| logo | `/images/branding/cafe-360-logo-black.webp` | official logo file |
| image | `/images/og.png` | the share image (it shows the logo) |
| telephone | +971556838426 | confirmed |
| email | Cafe360dxb@gmail.com | confirmed |
| priceRange | AED 12–49 | Calculated from the public menu prices every build. Today it is 96 items, lowest AED 12, highest AED 49. |
| currenciesAccepted | AED | menu prices |
| servesCuisine | Breakfast, Coffee, Smoothies, Juices, Sandwiches | menu categories |
| menu | `<site>/menu` | |
| address | streetAddress "47XV+XQ2, Muscat St, Nad Al Sheba 1", addressLocality "Dubai", addressRegion "Dubai", addressCountry "AE" | Confirmed address, split into the right fields. Nothing has been added. |
| openingHoursSpecification | Monday–Sunday, 07:00–23:00 | confirmed "7:00 AM to 11:00 PM" |

**`WebSite`**, with `@id` `<site>/#website`: name, url, inLanguage `en-AE`, and the café as publisher.

**Changes since the audit (6 December 2026):**
- `priceRange` went from "AED", which isn't a range, to the real menu range.
- The address locality went from "Nad Al Sheba 1, Dubai" to "Dubai", with the community moved into `streetAddress`.
- Added `email`, `logo`, `@id`, `currenciesAccepted` and the `WebSite` node.

## Needs CAFE360's confirmation before it can be added

Nothing here will be guessed.

| Property | What to ask for |
|---|---|
| `address.streetAddress` (full) | The building or villa name and number, and the street address exactly as it appears on the Google Business Profile. Only a plus code and the street are confirmed. |
| `geo` (latitude, longitude) | The map pin coordinates from the Google Business Profile. |
| `sameAs` | Official profile URLs: Instagram (currently marked pending), the Google Business Profile, and any others. |
| `hasMap` | The Business Profile place URL. This would also replace the search-based map link on Locations. |
| `image` (photos) | Permission to use specific real photos of the café or food as the business image, instead of the logo. |
| `servesCuisine` wording | Optional. How CAFE360 wants to describe its cuisine, e.g. "Café", "Healthy". |
| Holiday or Ramadan hours | `specialOpeningHoursSpecification`, when they differ from 07:00–23:00. |

## Deliberately not added

- **Reviews and ratings.** There are no verified reviews, and Google doesn't show self-published review stars for a business on its own site.
- **`Menu` / `MenuItem` for all products.** It's valid schema.org, but Google shows no rich result for menus. The full menu is now in the `/menu` page's HTML, which serves crawlers better. It can be added later if wanted.
- **`SearchAction`.** The menu search has no URL template meant for search engines.

## Validation

- Local: the JSON parses on every page, and there is one block per page (`@graph` with two nodes).
- Not yet possible: the Google Rich Results Test and validator.schema.org need the public URL after launch. See `docs/seo/launch.md`.
