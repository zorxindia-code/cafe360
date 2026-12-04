# CAFE360

Website for CAFE360. Next.js 16 (App Router), React 19, GSAP, Lenis.

    npm install
    npm run dev                      # http://localhost:3000
    npm run build && npm start       # production build

## Deploying to Vercel

Import the repository in Vercel. The defaults are correct (framework: Next.js, build: `npm run build`, Node 20.9 or newer). No environment variables are needed.

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Vercel production domain | Address used for links in search and social previews |
| `SITE_INDEXABLE` | off | Set to `true` only for an approved launch. Until then every page is `noindex` and robots.txt blocks crawlers |

The Adobe Fonts kit (`src/lib/fonts.ts`) must allow the production domain in its Adobe web project settings.

## Where things live

- Colours: `src/lib/palette.ts`
- Copy: `src/data/content.ts`
- Menu: `src/data/products.ts`, homepage picks and moods: `src/data/featured.ts`
- Photos for the About page and the home page's Culture section: `src/data/gallery.ts`
- Visit details (all pending confirmation): `src/data/locations.ts`, see `docs/business-details-to-confirm.md`
- Reviews (hidden until verified ones are added): `src/data/reviews.ts`
- Landing carousel: `src/data/hero-products.ts`, `src/lib/carousel-config.ts`
- Official logo: `src/lib/brand.ts`
- Asset sources: `docs/asset-migration-report.md`
