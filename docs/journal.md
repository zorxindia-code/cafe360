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

| Role | Can |
|---|---|
| `editor` | Write, save drafts, upload images, preview |
| `publisher` | Everything an editor can, plus publish, update live articles, unpublish and delete |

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
| Sign-in attempts | Collection `journal_log`, deleted automatically after 90 days |
| Public pages | `src/app/(site)/blog/` |
| Studio | `src/app/studio/`, `src/components/studio/` |
| Data, validation and auth | `src/lib/journal/` |

Articles are never written to the server's file system, so they persist on Vercel.

## Configuration (required before the studio works)

Set these in Vercel (Production, and Preview if you want to use the studio there) and in a local
`.env.local`. Never commit them.

| Variable | Value |
|---|---|
| `JOURNAL_MONGODB_URI` | Connection string for a MongoDB database (see below) |
| `JOURNAL_DB_NAME` | Optional. Defaults to `cafe360_journal`. |
| `JOURNAL_ADMIN_USERS` | Comma-separated `email:role:hash` entries, e.g. `owner@example.com:publisher:scrypt.32768.8.1.…` |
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
- Only publishers can publish, unpublish or delete. The server checks this, not just the buttons.
- Article bodies are stored as structured JSON from an allow-list (paragraphs, headings H2–H4, lists,
  quotes, dividers, images, bold, italic, underline, safe links) and rendered by React. HTML is never
  stored or injected.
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
