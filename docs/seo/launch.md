# CAFE360: search engine launch configuration

The site is **closed to search engines** until the launch is approved. Three layers keep it closed:

1. a `noindex, nofollow` robots meta tag on every page;
2. `Disallow: /` in `/robots.txt`;
3. an `X-Robots-Tag: noindex, nofollow` header on every response, including images and files.

All three are controlled by `src/lib/site.ts`. Nothing changes until the environment variables below are set.

## Environment variables

| Variable | Purpose | Where |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | The verified public domain, e.g. `https://www.example.ae` (https, no trailing slash). It's used for canonical links, Open Graph URLs, the sitemap, robots.txt and the structured data. | Vercel → Project → Settings → Environment Variables, **Production** only. |
| `SITE_INDEXABLE` | Set it to `true` **only** for the approved launch. | Vercel, **Production** only. Never set it for Preview or Development. |

The site is open to search engines only when **all** of these are true:
- `SITE_INDEXABLE=true`;
- `NEXT_PUBLIC_SITE_URL` is a public `https://` address (localhost and IP addresses are rejected);
- the build is Vercel's production environment, or a build not on Vercel.

Safeguards:
- If `SITE_INDEXABLE=true` is set but the address is missing or isn't https, the build stops with an error, so wrong URLs can't be published.
- Preview deployments stay closed even if the variable is copied there by mistake.
- If `NEXT_PUBLIC_SITE_URL` isn't set, the address falls back to Vercel's production domain, or `http://localhost:3360` when running locally. Set it before launch, so that no Vercel or localhost address ends up in canonical links or the sitemap.

## Launch checklist (needs approval)

1. Connect the final domain in Vercel. Choose www or apex, and redirect the other one, plus `*.vercel.app`, to it.
2. Set `NEXT_PUBLIC_SITE_URL` (Production), then redeploy and check:
   - `view-source:` on `/`: `<link rel="canonical" href="https://…">` uses the domain;
   - `/sitemap.xml` lists `https://…/`, `/menu`, `/about`, `/blog`, `/visit-us` and every published Journal article.
3. Set `SITE_INDEXABLE=true` (Production) and redeploy. Then check:
   - `/robots.txt` shows `Allow: /` and the sitemap line;
   - there's no robots meta tag on the pages;
   - `curl -I` on any URL has no `X-Robots-Tag`.
4. Google Search Console: verify the domain by DNS, submit `/sitemap.xml`, and inspect the main URLs (`/`, `/menu`, `/about`, `/blog`, `/visit-us`).
5. Run the Rich Results Test and the Schema.org validator on `/`.

## Fonts (Adobe Fonts setting, not code)

The Sinter kit's CSS comes from Adobe, so its `font-display` can only be changed in the Adobe Fonts web project settings: **Font display → swap**. Lighthouse flags it on every page. Changing it doesn't alter the fonts or their look. The loader already hides the brief swap on first load.
