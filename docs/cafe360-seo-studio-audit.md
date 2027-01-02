# CAFE360 SEO Studio: audit

Audit date: 17 December 2026. This audit only read the code and the live site; nothing was changed.
- **Code checked:** `main` at `864db2b`.
- **Live site checked:** `https://www.cafe360.ae`, with read-only HTTP requests.
- **Earlier documents:** `docs/journal.md` and `docs/seo/*`. Their claims were checked against the current code.

**Verified** means checked here, in the code or on the live site. **Not verified** means it can't be exercised without a configured database and a signed-in session, so the finding is based on the code alone.

## 1. Dashboard

| | |
|---|---|
| URL | `https://www.cafe360.ae/studio` (sign-in at `/studio/login`) |
| Aliases | `/seo-studio` and `/seo-studio/*` → `/studio` (307, temporary). `/admin` doesn't exist (404). |
| Screens | Overview, Journal (list, editor, preview), Media, Keywords, Page SEO, Local SEO, Technical SEO, Analytics, Activity, Login. There are 12 routes in `src/app/studio/`. |
| UI | `src/components/studio/` (17 components; TipTap rich-text editor) and `src/app/studio/studio.css` |
| Server API | Next.js server actions in `src/app/studio/actions.ts`: sign-in and sign-out; articles (create, save, publish, unpublish, archive, delete, revisions); media; page SEO; business details; redirects; crawl; keywords. There are no REST endpoints for the studio. |
| Logic | `src/lib/journal/*` handles articles, auth, the database, media and roles. `src/lib/seo/*` handles analysis, the crawler, keywords, page SEO, redirects and settings. |
| Database | MongoDB (database `cafe360_journal`). The collections are:<br>• `articles`, `article_revisions`, `journal_log` and `studio_settings` (page SEO, business details, redirects and keywords);<br>• GridFS `journal_media` for images.<br>It is separate from PRESS'D. |
| Authentication | Users come from an environment variable (`email:role:scrypt-hash`).<br>• **Session:** a signed `c360_studio` cookie (httpOnly, secure in production).<br>• **Roles:** `editor`, `seo` and `admin`, checked on the server for every action.<br>• **Limits:** sign-in locks for 15 minutes after 5 failed attempts, and actions are rate-limited.<br>• **Route gate:** `src/proxy.ts` sends visitors without a session to the login page and adds `noindex`, `no-store` and `DENY`-framing headers. |

### Required configuration (names only)

| Variable | Needed for | Production |
|---|---|---|
| `JOURNAL_MONGODB_URI` | Studio and Journal storage | **Missing**. Verified: the live login page shows "Setup needed". |
| `JOURNAL_SESSION_SECRET` | Signing the session cookie | **Missing** (the same page) |
| `JOURNAL_ADMIN_USERS` | Accounts and roles | **Missing** (the same page) |
| `JOURNAL_DB_NAME` | Optional; the default is `cafe360_journal` | n/a |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, the sitemap and the schema | The sitemap and canonicals already show `https://www.cafe360.ae`, but that address may come from Vercel's production domain fallback, so whether the variable is set is not verified. |
| `SITE_INDEXABLE` | Opening the site to search engines | **Not set**. Verified: the site is noindex everywhere. |

Hashes are created with `npm run journal:hash-password`.

### Local and production status

- **Local:** there is no `.env*` file in the project, so locally the studio also shows the setup screen. The code builds, and it was tested with a database during development (commits `0dfa95f` and `e161b8d`).
- **Production:**
  - the studio is deployed and its routes, redirects and headers respond correctly;
  - **it can't be used**, because the three `JOURNAL_*` variables are missing;
  - for the same reason no Journal articles are live, and the sitemap lists only the 5 pages.

## 2. Feature checklist

**Fully Working (code)** means the feature is complete in the code and was tested during development, but is not verified in production because the studio isn't configured there.

| Feature | Status | Notes |
|---|---|---|
| Dashboard overview | Fully Working (code) | Counts, SEO pass rate, items needing attention, recent activity |
| Journal and blog management | Fully Working (code) | Search, filters, duplicate, archive and restore |
| Content editor | Fully Working (code) | TipTap editor with headings, lists, links, images, tables and CTA buttons; autosave; unsaved-changes guard |
| Draft, preview and publish | Fully Working (code) | Drafts return 404 publicly. Preview is noindex and signed-in only. Publishing is instant. There is **no scheduled publishing**, by design (no scheduler on free hosting). |
| Media library and cover uploads | Fully Working (code) | Stored in GridFS (up to 4 MB each), with alt text, usage tracking and delete protection for images in use |
| Page SEO management | Fully Working (code) | Title, description, social fields and noindex for the 5 public pages |
| Meta titles and descriptions | Fully Working | Verified live on `/`. Studio overrides are code only. |
| Keyword management | Partially Implemented | It's a planning tool: targets, status and usage checks. It has **no search volume or ranking data**, because that needs Search Console. |
| Canonical URLs | Fully Working | Verified live (`https://www.cafe360.ae`). Each article can have its own canonical. |
| Local SEO settings | Fully Working (code) | Business details feed the footer, Visit Us and the schema. The name and map pin are fixed by design. |
| Technical SEO tools | Fully Working (code) | Live crawl (status codes, titles, H1s, alt text, broken links, duplicates), robots and sitemap view, redirect manager |
| SEO content analyser | Fully Working (code) | Live editor checks grouped as issues, warnings and passed (`src/lib/seo/analyze.ts`) |
| Google Analytics | Not Implemented | The screen explains what connecting it needs; it shows no data, by design |
| Google Search Console | Not Implemented | The same. There is no verification meta tag in the code (DNS verification is planned). |
| Authentication and permissions | Fully Working (code) | Production sign-in is not verified, because no accounts are configured there |
| Database and storage | Not Verified | The MongoDB code exists, but there is no production database |

## 3. Technical SEO (public site)

| Check | Result |
|---|---|
| Indexability | **Closed (verified).** Every page has `<meta name="robots" content="noindex, nofollow">` and an `X-Robots-Tag: noindex, nofollow` header. This is the intended staging guard (`src/lib/site.ts`), and it stays until `SITE_INDEXABLE=true` is set at launch. |
| robots.txt | `Disallow: /` (verified). After launch it allows everything except `/studio` and `/seo-studio`, and adds the sitemap line. |
| Sitemap | 200, listing `/`, `/menu`, `/about`, `/blog` and `/visit-us` on `https://www.cafe360.ae` (verified). Published articles are added automatically, and drafts and noindex articles are excluded. |
| Domain | `cafe360.ae` returns a 308 redirect to `https://www.cafe360.ae/` (verified) |
| Metadata and canonicals | Titles, descriptions and canonicals are present (verified on `/`). The home title is "CAFE360 \| Cafe in Nad Al Sheba, Dubai". |
| Open Graph and favicon | `og:title`, `og:url` and `og:image` (`/images/og.png`) are present, along with `favicon.ico`, `icon.png` and `apple-icon.png` (verified) |
| Structured data | JSON-LD with `CafeOrCoffeeShop`, `PostalAddress`, `GeoCoordinates`, `OpeningHoursSpecification` and `WebSite` (verified on `/`). Not yet run through the Rich Results Test. |
| Brand keyword | "CAFE360" appears in titles, Open Graph, the schema and the content (verified on `/`) |
| PRESS'D references | **None in the live HTML** (checked on all 5 pages). In the code, they appear only in developer comments and in the generated-file headers of the menu data. No public text is affected. |
| Journal indexing | No articles are published, since there is no database in production. Article pages carry their own canonicals and are listed in the sitemap once published. |
| Search Console | **Not verified or connected.** No evidence of verification, and no indexing data. Indexing and ranking status are unknown, and with noindex Google can't index the site anyway. |
| Unknown URLs | Return 404 (verified). Redirects saved in the studio are served by the `[...path]` catch-all route. |

**What currently stops Google from indexing CAFE360:**
- the deliberate noindex settings (the meta tag, the header and robots.txt);
- the missing Search Console property.

Neither is a code defect; both are launch steps (`docs/seo/launch.md`).

## 4. Dashboard quality

- **Security:**
  - scrypt password hashes compared in constant time;
  - an httpOnly, signed session cookie;
  - role checks on the server for every action;
  - sign-in lockout and per-action rate limits;
  - `noindex`, `no-store` and frame-deny headers on the studio.

  No issues found in the code read. Secrets live only in environment variables, and no `.env` file is in the repository.
- **Responsive design:** the studio stylesheet has phone and tablet breakpoints, and mobile layouts were checked during development (including the table-overflow fix). It was not re-tested in this audit.
- **Duplicates:** there is one dashboard (`/studio`); `/seo-studio` is only a redirect. No duplicate implementation was found.
- **Gaps and possible problems:**
  - analytics and Search Console are placeholders;
  - keywords have no external data;
  - there is no scheduled publishing;
  - the `/seo-studio` redirect is temporary (307), which is fine for a private tool.

  No functional bugs were found in the code read, but the end-to-end flows are **not verified in production** until it's configured.

## 5. Recommendations

**Critical (before the studio can be used, or before launch)**
1. Add `JOURNAL_MONGODB_URI`, `JOURNAL_SESSION_SECRET` and `JOURNAL_ADMIN_USERS` in Vercel (Production). Use a free MongoDB Atlas cluster with a user limited to `cafe360_journal`. Then redeploy, sign in and run a live crawl.
2. When launch is approved:
   - confirm `NEXT_PUBLIC_SITE_URL=https://www.cafe360.ae`;
   - set `SITE_INDEXABLE=true` (Production only) and redeploy;
   - check robots.txt, the absence of the robots meta tag and of the `X-Robots-Tag` header.
3. Verify the domain in Google Search Console (DNS), submit `/sitemap.xml`, and inspect the 5 main URLs.

**Important**
4. Run the Rich Results Test and the Schema.org validator on `/`.
5. Publish the first real Journal articles, so `/blog` isn't empty at launch.
6. In Adobe Fonts, set the Sinter kit's font display to swap (Lighthouse flags this; it's a setting, not code).

**Optional**
7. Connect Search Console and GA4 through a server-side service account, so the Analytics and Keywords screens show real data.
8. Change the code comments that mention PRESS'D to neutral wording. This is cosmetic, since none of them are public.

## 6. Verdict

The existing SEO Studio is **sufficient for basic SEO management**:
- writing and publishing Journal articles;
- per-page metadata;
- local business data;
- redirects;
- technical crawling.

It needs no new dashboard. What's missing is **configuration, not code**: the three `JOURNAL_*` variables to make it usable, then the approved launch steps (indexing and Search Console) so Google can index the site. Analytics and keyword data stay unavailable until Google services are connected.
