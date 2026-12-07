# CAFE360

Website for CAFE360. Next.js 16 (App Router), React 19, GSAP, Lenis.

    npm install
    npm run dev                      # http://localhost:3000
    npm run build && npm start       # production build

## Deploying to Vercel

Import the repository in Vercel. The defaults are correct (framework: Next.js, build: `npm run build`, Node 20.9 or newer). The site needs no environment variables. The Journal's SEO Studio needs four (see `docs/journal.md`); without them, the Journal shows its empty state.

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Vercel production domain | Address used for links in search and social previews |
| `SITE_INDEXABLE` | off | Set to `true` only for an approved launch. Until then every page is `noindex` and robots.txt blocks crawlers |
| `JOURNAL_MONGODB_URI`, `JOURNAL_DB_NAME`, `JOURNAL_ADMIN_USERS`, `JOURNAL_SESSION_SECRET` | unset | Journal storage and studio sign-in, see `docs/journal.md` |

The Adobe Fonts kit (`src/lib/fonts.ts`) must allow the production domain in its Adobe web project settings.

## Where things live

- Colours: `src/lib/palette.ts`
- Copy: `src/data/content.ts` (Our Story: the `story` object)
- Navigation (landing, menu, footer): `src/data/navigation.ts`
- Journal and SEO Studio (`/blog`, `/studio`): `docs/journal.md`
- Images still needed for Our Story: `docs/our-story-assets.md`
- Menu: `src/data/products.ts`, homepage picks and moods: `src/data/featured.ts`
- Photos for the Our Story page and the home page's Culture section: `src/data/gallery.ts`
- Visit details (all pending confirmation): `src/data/locations.ts`, see `docs/business-details-to-confirm.md`
- Reviews (hidden until verified ones are added): `src/data/reviews.ts`
- Landing carousel: `src/data/hero-products.ts`, `src/lib/carousel-config.ts`
- Official logo: `src/lib/brand.ts`
- Asset sources: `docs/asset-migration-report.md`
