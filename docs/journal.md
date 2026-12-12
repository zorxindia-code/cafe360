# Journal and SEO Studio

The Journal (`/blog`) shows articles written and published in the SEO Studio (`/studio`). The studio is
part of this site. It reuses the approach of the PRESS'D SEO Studio (MongoDB, signed-in editors, a
TipTap editor, images stored in the database), but it has its own code, database and accounts. Nothing
is shared with PRESS'D, and the PRESS'D project was not changed.

## Workflow

1. Sign in at `/studio/login`.
2. Click **New article**, then fill in the title, excerpt and body, and choose a cover image with alt text.
3. Optional: set the category, author, publication date and the search & sharing fields (SEO title,
   meta description, canonical URL, Open Graph image). The panel shows a search-result preview.
4. **Save draft**. Drafts are never public: their address returns 404.
5. **Preview** saves, then opens the draft exactly as it will look. Only signed-in users can see the
   preview, and it is marked noindex.
6. **Publish** (publishers only). The article appears straight away on `/blog`, at `/blog/<slug>`,
   under "More from the Journal" and in `/sitemap.xml`. There is no rebuild or redeploy.
7. Later edits are saved as a draft. The live article doesn't change until you click
   **Update live article**.
8. **Unpublish** takes the article off the site and the sitemap but keeps it in the studio.
   **Delete** removes it completely.

The excerpt and the body are stored separately. The excerpt appears on the Journal cards and under the
article title. The body is the article itself.

### Roles

| Role | Name in the studio | Can |
|---|---|---|
| `editor` | Content Editor | Write, save and autosave drafts, restore earlier versions, duplicate, upload images and edit their alt text, preview. View every SEO screen. |
| `seo` | SEO Specialist | Everything an editor can, plus publish, update live articles, unpublish, archive and restore, page SEO, local SEO and redirects |
| `admin` | Administrator | Everything, plus delete articles (not while published) and unused images, and the activity log |

`publisher`, the earlier role name, still works and means `seo`. To make the owner an Administrator,
set their entry in `JOURNAL_ADMIN_USERS` in Vercel to `owner@…:admin:<hash>` (the same hash) and
redeploy; nothing else changes. Every action checks the role on the
server; the screens only hide what the server would refuse anyway.

## SEO Studio dashboard

`/studio` (also reachable at `/seo-studio`) opens on the **Overview**: article counts, the share of
SEO checks that pass, what needs attention (missing titles, descriptions and alt text, broken internal
links, duplicate metadata), recommendations, recent activity and quick actions. Every number is
measured from the stored content. Scheduled publishing is not offered: there is no scheduler on the
free hosting, so publishing is always immediate.

| Screen | What it does |
|---|---|
| Journal | Search and filter articles (status, category, tag, featured), duplicate, open the editor |
| Editor | Title, excerpt and body (headings, lists, quotes, links, images, tables, call-to-action buttons); cover and alt text; category, tags, author, date, featured; focus and secondary keywords; SEO and social title and description; canonical; social image; noindex; search and social previews; live SEO checks grouped as issues, warnings and passed; version history; autosave after 5 seconds; a warning before leaving with unsaved changes |
| Media library | Drag-and-drop upload of several images, search, alt text and title per image, size and dimensions, where each image is used. An image in use cannot be deleted. Thumbnails and the site use resized WebP versions (Next.js image optimisation) |
| Keywords | A keyword plan: primary, secondary or internal-label keywords, each with a target page or article (or a new article to write), a group, a status (planned, in progress, optimized) and notes. Shows where each keyword is actually used and warns when one primary keyword targets two pages. Planned keywords are suggested in the editor's focus keyword field. No search volumes or rankings: those need an authorised source such as Search Console |
| Page SEO | Title, description, social title, description and image, noindex for Home, Menu, Our Story, Journal and Visit Us. Empty fields keep the defaults. Addresses and content are not editable here |
| Local SEO | Description, address, street address, phone, email, hours and social profiles used by the footer, Visit Us, Our Story and the structured data. The name, map pin and Google Maps link are fixed: the link stays on the client-approved listing until it is officially rebranded, and the Google Business Profile is never changed from the studio |
| Technical SEO | A live crawl of the site's own pages (HTTP status, redirects, titles, descriptions, canonicals, H1 and heading order, image alt attributes, broken internal links, duplicates, noindex), the indexing state (the staging noindex can only change through the deployment), robots.txt, the sitemap's addresses, all checks, per-article results, and the redirect manager |
| Analytics | Search Console and Google Analytics are not connected; the screen says what connecting them needs. No traffic figures are shown until then |
| Activity log | Every studio action in the last 90 days (administrators) |

### Live crawl

The crawl requests only the site's own address (`NEXT_PUBLIC_SITE_URL`, or the Vercel production
address): there is no address field, redirects are followed by hand and never off the site, and the
studio, uploaded files and the API are skipped. Limits: 60 pages, 3 requests at a time, 8 seconds per
request, 1.5 MB per page, 40 seconds in all, and 3 scans per person in 10 minutes. The latest report
is kept in `studio_settings` (document `crawl`). robots.txt is read and reported, not obeyed, because
the staging robots.txt blocks everything.

### Images

Images inserted in an article keep their width and height (articles written earlier get them from
the media library when read). The Journal shows every image (covers, cards and article images) through
Next.js image optimisation: resized WebP versions in several widths, with the original ratio and alt
text. An image cannot be deleted while any article, published version, saved version in the history
or page SEO setting uses it.

### Version history

Each save, publish and restore keeps a copy of the draft (autosaves at most one every 10 minutes);
the newest 40 per article are kept in `article_revisions`. Restoring makes that version the draft; the
live article changes only when it is published again.

### Redirects

Redirects (`studio_settings`, document `redirects`) apply only to addresses without their own page,
so they can never hide a page of the site. Loops, chains and redirects to themselves are refused.
When a published article's address changes, the old address is redirected automatically (308) and
older redirects to it are pointed at the new address.

### Archive

Archiving takes a published article off the Journal and moves it out of the list. Restoring brings it
back as unpublished (or a draft) to be published again deliberately.

### Checks before publishing

- Title, excerpt, cover image, cover alt text, at least 30 words of body text.
- Every image in the body must have alt text.
- The slug must be unique and use lowercase letters, numbers and hyphens.
- The publication date can't be in the future.
- A canonical URL can only point to this site.

## Where things live

| What | Where |
|---|---|
| Articles | MongoDB database `cafe360_journal`, collection `articles`. Each document holds the draft and the live version. |
| Images | The same database, GridFS bucket `journal_media`, served at `/media/<id>.<ext>` with a one-year cache |
| Sign-in attempts and studio activity | Collection `journal_log`, deleted automatically after 90 days |
| Version history | Collection `article_revisions` |
| Page SEO, business details, redirects | Collection `studio_settings` (cache tag `seo-settings`) |
| Public pages | `src/app/(site)/blog/` |
| Studio | `src/app/studio/`, `src/components/studio/` |
| Data, validation and auth | `src/lib/journal/` |
| SEO checks, page SEO, local SEO, redirects | `src/lib/seo/` |

Articles are never written to the server's file system, so they persist on Vercel.

## Configuration (required before the studio works)

Set these in Vercel (Production, and Preview if you want to use the studio there) and in a local
`.env.local`. Never commit them.

| Variable | Value |
|---|---|
| `JOURNAL_MONGODB_URI` | Connection string for a MongoDB database (see below) |
| `JOURNAL_DB_NAME` | Optional. Defaults to `cafe360_journal`. |
| `JOURNAL_ADMIN_USERS` | Comma-separated `email:role:hash` entries, roles `admin`, `seo` or `editor`, e.g. `owner@example.com:admin:scrypt.32768.8.1.…` |
| `JOURNAL_SESSION_SECRET` | At least 32 random characters, e.g. `openssl rand -base64 48`. Use a different value per environment. |

Until these are set, `/blog` shows the empty state ("The first stories are on their way") and the
sign-in page lists which variable names are missing.

### MongoDB

The free MongoDB Atlas tier (M0) is enough for the Journal. No paid service is needed.

1. In Atlas, create a project for CAFE360 and a free M0 cluster in a nearby region (e.g. Bahrain or Frankfurt).
2. Create a database user that can read and write only the `cafe360_journal` database.
3. Under Network Access, allow Vercel's connections (`0.0.0.0/0`, protected by the user's password,
   is the usual setting for Vercel without a static IP).
4. Copy the `mongodb+srv://…` connection string into `JOURNAL_MONGODB_URI`.

The PRESS'D Atlas cluster could technically hold this database too, but a separate project and user
keep the two sites' data and credentials apart.

### Accounts

For each person, generate a password hash:

```sh
npm run journal:hash-password
```

Then add `email:role:hash` to `JOURNAL_ADMIN_USERS` and redeploy. The password itself is never stored.
To remove someone, delete their entry and redeploy.

Sign-in sessions last 8 hours. After 5 failed attempts in 15 minutes, that account is locked for 15 minutes.

## Security

- `/studio` requires sign-in (`src/proxy.ts` and every studio page and action check it). It is
  `noindex`, can't be framed, isn't cached, and is disallowed in `robots.txt` after launch.
- Only SEO Specialists and Administrators can publish, unpublish, archive or change page SEO, local SEO
  and redirects; only Administrators can delete. The server checks this, not just the buttons.
- Every change is validated on the server and recorded in the activity log (`journal_log`, 90 days).
  Saves, uploads and new articles are rate-limited per person.
- Article bodies are stored as structured JSON from an allow-list (paragraphs, headings H2–H4, lists,
  quotes, dividers, images, tables, call-to-action buttons, bold, italic, underline, safe links) and
  rendered by React. HTML is never stored or injected.
- Uploads: JPEG, PNG, WebP or GIF only, checked from the file's bytes, not its name. SVG is refused.
  Images must be at least 600 px wide and at most 4 MB (Vercel's request limit is 4.5 MB). Images are
  served with `nosniff` and a sandboxed Content Security Policy.

## SEO

Each article is rendered on the server with:
- a unique title and description;
- a canonical link;
- Open Graph and Twitter tags (the cover image, or a chosen OG image);
- `BlogPosting` and `BreadcrumbList` JSON-LD;
- one `h1`, with headings from the editor as `h2`–`h4`.

Unknown slugs and drafts return a real 404. The site-wide staging `noindex` still applies to the
Journal until launch (`SITE_INDEXABLE`, see `docs/seo/launch.md`).

## Caching

Journal pages are cached (`"use cache"`, tag `journal`). Publish, update, unpublish and delete
refresh the tag, so changes appear immediately.

A build reads the published articles from the database. If a build runs without `JOURNAL_MONGODB_URI`
(or can't reach the database), the Journal is built empty. It then fills again on the next publish
action, or the next build that has the variable.

## Content

No articles were written for launch. The Journal shows its empty state until CAFE360 publishes real
stories. The articles used during testing were deleted.
