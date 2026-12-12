"use server";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { ArticleValidationError, articlePath } from "@/lib/journal/article";
import { ForbiddenError, requireUser, signIn, signOut } from "@/lib/journal/auth";
import { MAX_UPLOAD_BYTES, UploadError } from "@/lib/journal/media";
import { JOURNAL_TAG } from "@/lib/journal/public";
import * as store from "@/lib/journal/store";
import { randomUUID } from "node:crypto";
import { validateBusiness } from "@/lib/seo/business";
import { crawlSite } from "@/lib/seo/crawler";
import { MAX_KEYWORDS, PAGE_TARGETS, parseKeywordList, validateKeywordFields, type Keyword } from "@/lib/seo/keywords";
import { PAGES, SettingsValidationError, validatePageSeo, type PageKey } from "@/lib/seo/pages";
import { followMove, upsertRedirect } from "@/lib/seo/redirects";
import { SEO_TAG, readSetting, writeSetting } from "@/lib/seo/settings";
import { site } from "@/lib/site";

/**
 * Everything the studio changes goes through these actions. Each one checks the session and the
 * role itself (lib/journal/roles.ts), validates its input on the server and records what it did in
 * the activity log. Publishing refreshes the public Journal, its articles and the sitemap at once
 * (the "journal" cache tag); page SEO, business details and redirects refresh "seo-settings".
 */
export type Result<T = undefined> = { ok: true; data: T } | { ok: false; field?: string; message: string };

const fail = (e: unknown): Result<never> => {
  if (e instanceof ArticleValidationError || e instanceof SettingsValidationError) return { ok: false, field: e.field, message: e.message };
  if (e instanceof UploadError || e instanceof store.RateLimitError || e instanceof ForbiddenError) return { ok: false, message: e.message };
  if (e && typeof e === "object" && "digest" in e) throw e; // redirects
  console.error("Studio:", e);
  return { ok: false, message: "Something went wrong. Nothing was changed; please try again." };
};
const MIN = 60 * 1000;

export async function signInAction(_prev: string | null, form: FormData): Promise<string | null> {
  const r = await signIn(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
  if (!r.ok) return r.message;
  redirect("/studio");
}

export async function signOutAction() {
  await signOut();
  redirect("/studio/login");
}

// ---------------------------------------------------------------- articles

export async function createAction() {
  const u = await requireUser("editor");
  await store.rateLimit(u.email, "create", 30, 10 * MIN);
  const id = await store.createArticle(u.email);
  await store.audit(u.email, "create", id, "New article");
  redirect(`/studio/articles/${id}`);
}

export async function duplicateAction(id: string): Promise<Result<string>> {
  try {
    const u = await requireUser("editor");
    await store.rateLimit(u.email, "create", 30, 10 * MIN);
    const copy = await store.duplicateArticle(id, u.email);
    await store.audit(u.email, "create", copy, "Duplicated an article");
    return { ok: true, data: copy };
  } catch (e) { return fail(e); }
}

export async function saveAction(id: string, fields: Record<string, unknown>, opts: { autosave?: boolean } = {}): Promise<Result<store.StudioArticle>> {
  try {
    const u = await requireUser("editor");
    const action = opts.autosave ? "autosave" : "save";
    await store.rateLimit(u.email, action, opts.autosave ? 200 : 120, 10 * MIN);
    const a = await store.saveDraft(id, fields, u.email, { autosave: opts.autosave });
    await store.audit(u.email, action, id, a.draft.title);
    return { ok: true, data: a };
  } catch (e) { return fail(e); }
}

/** Saves the editor's fields, then publishes that saved draft. A changed address gets a redirect. */
export async function publishAction(id: string, fields: Record<string, unknown>): Promise<Result<store.StudioArticle>> {
  try {
    const u = await requireUser("seo");
    await store.saveDraft(id, fields, u.email);
    const { article, oldSlug, slug } = await store.publish(id, u.email);
    if (oldSlug) {
      await writeSetting("redirects", followMove(await readSetting("redirects"), articlePath(oldSlug), articlePath(slug), u.email), u.email);
      updateTag(SEO_TAG);
    }
    updateTag(JOURNAL_TAG);
    await store.audit(u.email, "publish", id, article.draft.title + (oldSlug ? ` (moved from ${articlePath(oldSlug)})` : ""));
    return { ok: true, data: article };
  } catch (e) { return fail(e); }
}

export async function unpublishAction(id: string): Promise<Result<store.StudioArticle>> {
  try {
    const u = await requireUser("seo");
    const article = await store.unpublish(id, u.email);
    updateTag(JOURNAL_TAG);
    await store.audit(u.email, "unpublish", id, article.draft.title);
    return { ok: true, data: article };
  } catch (e) { return fail(e); }
}

export async function archiveAction(id: string): Promise<Result<store.StudioArticle>> {
  try {
    const u = await requireUser("seo");
    const article = await store.archive(id, u.email);
    updateTag(JOURNAL_TAG);
    await store.audit(u.email, "archive", id, article.draft.title);
    return { ok: true, data: article };
  } catch (e) { return fail(e); }
}

export async function restoreArchivedAction(id: string): Promise<Result<store.StudioArticle>> {
  try {
    const u = await requireUser("seo");
    const article = await store.restoreFromArchive(id, u.email);
    await store.audit(u.email, "restore", id, article.draft.title);
    return { ok: true, data: article };
  } catch (e) { return fail(e); }
}

export async function deleteAction(id: string): Promise<Result> {
  try {
    const u = await requireUser("admin");
    const { title } = await store.deleteArticle(id);
    updateTag(JOURNAL_TAG);
    await store.audit(u.email, "delete", id, title);
  } catch (e) { return fail(e); }
  redirect("/studio/articles");
}

export async function revisionsAction(id: string): Promise<Result<store.RevisionItem[]>> {
  try {
    await requireUser("editor");
    return { ok: true, data: await store.listRevisions(id) };
  } catch (e) { return fail(e); }
}

/** Makes an earlier version the draft. The live article does not change until it is published. */
export async function restoreRevisionAction(id: string, revisionId: string): Promise<Result<store.StudioArticle>> {
  try {
    const u = await requireUser("editor");
    const a = await store.restoreRevision(id, revisionId, u.email);
    await store.audit(u.email, "restore-version", id, a.draft.title);
    return { ok: true, data: a };
  } catch (e) { return fail(e); }
}

// ---------------------------------------------------------------- media

export async function uploadAction(form: FormData): Promise<Result<store.MediaItem>> {
  try {
    const u = await requireUser("editor");
    await store.rateLimit(u.email, "upload", 40, 10 * MIN);
    const file = form.get("file");
    if (!(file instanceof File)) return { ok: false, message: "Choose an image file." };
    if (file.size > MAX_UPLOAD_BYTES) return { ok: false, message: "Images must be at most 4 MB." };
    const m = await store.storeImage(new Uint8Array(await file.arrayBuffer()), u.email, { alt: String(form.get("alt") ?? ""), title: String(form.get("title") ?? "") });
    await store.audit(u.email, "upload", m.id, file.name.slice(0, 80));
    return { ok: true, data: m };
  } catch (e) { return fail(e); }
}

export async function mediaAction(): Promise<Result<store.MediaItem[]>> {
  try {
    await requireUser("editor");
    return { ok: true, data: await store.listMedia() };
  } catch (e) { return fail(e); }
}

export async function updateMediaAction(id: string, details: { alt: string; title: string }): Promise<Result<store.MediaItem>> {
  try {
    const u = await requireUser("editor");
    const m = await store.updateMedia(id, details);
    await store.audit(u.email, "media-details", id, details.alt);
    return { ok: true, data: m };
  } catch (e) { return fail(e); }
}

async function usageWithPages() {
  const pages = await readSetting("pages");
  const extra = PAGES.flatMap((p) => (pages[p.key]?.ogImage ? [{ src: pages[p.key]!.ogImage!, where: `Page SEO: ${p.label}` }] : []));
  return store.mediaUsage(extra);
}

export async function mediaUsageAction(): Promise<Result<Record<string, string[]>>> {
  try {
    await requireUser("editor");
    return { ok: true, data: Object.fromEntries(await usageWithPages()) };
  } catch (e) { return fail(e); }
}

/** Deletes an image nothing uses (articles, drafts and page SEO are checked first). */
export async function deleteMediaAction(id: string): Promise<Result> {
  try {
    const u = await requireUser("admin");
    await store.deleteMedia(id, await usageWithPages());
    await store.audit(u.email, "media-delete", id);
    return { ok: true, data: undefined };
  } catch (e) { return fail(e); }
}

// ---------------------------------------------------------------- page SEO, local SEO, redirects

export async function savePageSeoAction(key: PageKey, fields: Record<string, unknown>): Promise<Result> {
  try {
    const u = await requireUser("seo");
    if (!PAGES.some((p) => p.key === key)) throw new SettingsValidationError("page", "Unknown page");
    const clean = validatePageSeo(fields);
    const pages = await readSetting("pages");
    await writeSetting("pages", { ...pages, [key]: clean }, u.email);
    updateTag(SEO_TAG);
    await store.audit(u.email, "page-seo", key, clean.title || "defaults");
    return { ok: true, data: undefined };
  } catch (e) { return fail(e); }
}

export async function saveBusinessAction(fields: Record<string, unknown>): Promise<Result> {
  try {
    const u = await requireUser("seo");
    await writeSetting("business", validateBusiness(fields), u.email);
    updateTag(SEO_TAG);
    await store.audit(u.email, "local-seo", null, "Business details");
    return { ok: true, data: undefined };
  } catch (e) { return fail(e); }
}

async function livePaths() {
  return new Set((await store.listArticles()).filter((a) => a.status === "published" && a.liveSlug).map((a) => articlePath(a.liveSlug!)));
}

export async function saveRedirectAction(input: Record<string, unknown>): Promise<Result> {
  try {
    const u = await requireUser("seo");
    const list = upsertRedirect(await readSetting("redirects"), input, { siteHost: new URL(site.url).host, liveArticlePaths: await livePaths(), actor: u.email });
    await writeSetting("redirects", list, u.email);
    updateTag(SEO_TAG);
    await store.audit(u.email, "redirect", String(input.from ?? ""), `→ ${String(input.to ?? "")}`);
    return { ok: true, data: undefined };
  } catch (e) { return fail(e); }
}

export async function deleteRedirectAction(from: string): Promise<Result> {
  try {
    const u = await requireUser("seo");
    const list = await readSetting("redirects");
    await writeSetting("redirects", list.filter((r) => r.from !== from), u.email);
    updateTag(SEO_TAG);
    await store.audit(u.email, "redirect-delete", from);
    return { ok: true, data: undefined };
  } catch (e) { return fail(e); }
}

// ---------------------------------------------------------------- live crawl and keyword planning

/** Crawls the site's own pages now and keeps the latest report. At most 3 scans per person in 10 minutes. */
export async function crawlAction(): Promise<Result> {
  try {
    const u = await requireUser("seo");
    await store.rateLimit(u.email, "crawl", 3, 10 * MIN);
    await store.audit(u.email, "crawl", null, "Started a live crawl");
    const report = await crawlSite(u.email);
    await writeSetting("crawl", report, u.email);
    return { ok: true, data: undefined };
  } catch (e) { return fail(e); }
}

async function keywordTargets() {
  const articles = await store.listArticles();
  return new Set<string>([...PAGE_TARGETS.map((t) => t.id), ...articles.map((a) => `article:${a.id}`)]);
}

export async function addKeywordsAction(raw: string, fields: Record<string, unknown>): Promise<Result<number>> {
  try {
    const u = await requireUser("seo");
    const words = parseKeywordList(raw);
    const f = validateKeywordFields(fields, await keywordTargets());
    const list = await readSetting("keywords");
    const now = new Date().toISOString();
    const fresh = words.filter((w) => !list.some((k) => k.keyword === w && k.target === f.target));
    if (list.length + fresh.length > MAX_KEYWORDS) throw new SettingsValidationError("keywords", `At most ${MAX_KEYWORDS} keywords`);
    const added: Keyword[] = fresh.map((keyword) => ({ id: randomUUID(), keyword, ...f, updatedAt: now, updatedBy: u.email }));
    await writeSetting("keywords", [...list, ...added], u.email);
    await store.audit(u.email, "keywords", null, `Added ${added.length}`);
    return { ok: true, data: added.length };
  } catch (e) { return fail(e); }
}

export async function updateKeywordAction(id: string, fields: Record<string, unknown>): Promise<Result> {
  try {
    const u = await requireUser("seo");
    const f = validateKeywordFields(fields, await keywordTargets());
    const list = await readSetting("keywords");
    if (!list.some((k) => k.id === id)) throw new SettingsValidationError("keywords", "That keyword no longer exists");
    await writeSetting("keywords", list.map((k) => (k.id === id ? { ...k, ...f, updatedAt: new Date().toISOString(), updatedBy: u.email } : k)), u.email);
    return { ok: true, data: undefined };
  } catch (e) { return fail(e); }
}

export async function deleteKeywordAction(id: string): Promise<Result> {
  try {
    const u = await requireUser("seo");
    const list = await readSetting("keywords");
    const k = list.find((x) => x.id === id);
    await writeSetting("keywords", list.filter((x) => x.id !== id), u.email);
    await store.audit(u.email, "keywords", null, `Removed “${k?.keyword ?? ""}”`);
    return { ok: true, data: undefined };
  } catch (e) { return fail(e); }
}
