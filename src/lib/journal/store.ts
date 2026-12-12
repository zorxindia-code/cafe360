import "server-only";
import { createHash } from "node:crypto";
import { GridFSBucket, ObjectId } from "mongodb";
import { site } from "@/lib/site";
import { ArticleValidationError, emptyArticle, slugify, validateArticle, withDefaults, type ArticleFields, type ArticleStatus } from "./article";
import { contentFacts, withImageSizes } from "./content";
import { journalDb, type ArticleDoc, type RevisionDoc } from "./db";
import { MIME, checkUpload, type ImageKind } from "./media";

/** Writes and studio reads. The public pages read through public.ts (cached) instead. */

const siteUrl = () => new URL(site.url);
export const isId = (id: string) => /^[0-9a-f]{24}$/.test(id);
const oid = (id: string) => {
  if (!isId(id)) throw new ArticleValidationError("id", "Unknown article");
  return new ObjectId(id);
};
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// ---------------------------------------------------------------- activity log and rate limits

export class RateLimitError extends Error {}

/** Records a studio action (kept 90 days). Never throws: the action itself has already happened. */
export async function audit(actor: string, action: string, target: string | null, note?: string, ok = true) {
  try {
    const { log } = await journalDb();
    await log.insertOne({ at: new Date(), actor, action, target, ok, ...(note ? { note: note.slice(0, 140) } : {}) });
  } catch (e) {
    console.error("Studio log:", (e as Error).message);
  }
}

/** At most `max` of this action by this person within the window (counted from the activity log). */
export async function rateLimit(actor: string, action: string, max: number, windowMs: number) {
  const { log } = await journalDb();
  const n = await log.countDocuments({ actor, action, at: { $gte: new Date(Date.now() - windowMs) } });
  if (n >= max) throw new RateLimitError("Too many requests in a short time. Wait a few minutes and try again.");
}

export type LogEntry = { at: string; actor: string; action: string; target: string | null; ok: boolean; note: string };
export async function recentActivity(limit = 50, opts: { includeSignIns?: boolean } = {}): Promise<LogEntry[]> {
  const { log } = await journalDb();
  const filter = opts.includeSignIns ? {} : { action: { $nin: ["sign-in", "autosave"] } };
  return (await log.find(filter, { sort: { at: -1 }, limit }).toArray()).map((l) => ({ at: l.at.toISOString(), actor: l.actor, action: l.action, target: l.target, ok: l.ok, note: l.note ?? "" }));
}

// ---------------------------------------------------------------- articles

export type StudioArticle = {
  id: string;
  draft: ArticleFields;
  /** The published version, if any (also kept while unpublished or archived). */
  live: ArticleFields | null;
  status: ArticleStatus;
  /** The draft differs from what is on the Journal. */
  changed: boolean;
  liveSlug: string | null;
  createdAt: string;
  savedAt: string;
  savedBy: string;
  liveAt: string | null;
};

const toStudio = (d: ArticleDoc): StudioArticle => {
  const draft = withDefaults(d.draft);
  const live = d.live ? withDefaults(d.live) : null;
  return {
    id: d._id.toHexString(),
    draft,
    live,
    status: d.status,
    changed: !live || !same(draft, live),
    liveSlug: live?.slug ?? null,
    createdAt: d.createdAt.toISOString(),
    savedAt: d.savedAt.toISOString(),
    savedBy: d.savedBy,
    liveAt: d.liveAt?.toISOString() ?? null,
  };
};

export async function listArticles(): Promise<StudioArticle[]> {
  const { articles } = await journalDb();
  return (await articles.find({}, { sort: { savedAt: -1 }, limit: 1000 }).toArray()).map(toStudio);
}

export async function getArticle(id: string): Promise<StudioArticle | null> {
  const { articles } = await journalDb();
  const d = await articles.findOne({ _id: oid(id) });
  return d ? toStudio(d) : null;
}

export async function createArticle(actor: string): Promise<string> {
  const { articles } = await journalDb();
  const now = new Date();
  const r = await articles.insertOne({ _id: new ObjectId(), draft: emptyArticle(), live: null, status: "draft", createdAt: now, createdBy: actor, savedAt: now, savedBy: actor, liveAt: null, liveBy: null });
  return r.insertedId.toHexString();
}

/** No two articles may share an address, whether published or still a draft. */
async function assertSlugFree(id: ObjectId, slug: string) {
  const { articles } = await journalDb();
  const other = await articles.findOne({ _id: { $ne: id }, $or: [{ "draft.slug": slug }, { "live.slug": slug }] }, { projection: { _id: 1 } });
  if (other) throw new ArticleValidationError("slug", `Another article already uses /blog/${slug}`);
}

async function freeSlug(base: string): Promise<string> {
  const { articles } = await journalDb();
  for (let i = 1; i < 100; i++) {
    const s = `${base}-copy${i > 1 ? `-${i}` : ""}`.slice(0, 80);
    if (!(await articles.findOne({ $or: [{ "draft.slug": s }, { "live.slug": s }] }, { projection: { _id: 1 } }))) return s;
  }
  return `${base.slice(0, 60)}-${Date.now().toString(36)}`;
}

/** A new draft with the same content. Never published, never featured. */
export async function duplicateArticle(id: string, actor: string): Promise<string> {
  const { articles } = await journalDb();
  const src = await articles.findOne({ _id: oid(id) });
  if (!src) throw new ArticleValidationError("id", "This article no longer exists");
  const from = withDefaults(src.draft);
  const now = new Date();
  const draft: ArticleFields = { ...from, title: `Copy of ${from.title || "untitled article"}`.slice(0, 140), slug: await freeSlug(from.slug || slugify(from.title) || "article"), publishedAt: "", featured: false, canonical: "" };
  const _id = new ObjectId();
  await articles.insertOne({ _id, draft, live: null, status: "draft", createdAt: now, createdBy: actor, savedAt: now, savedBy: actor, liveAt: null, liveBy: null });
  await addRevision(_id, actor, "duplicate", draft);
  return _id.toHexString();
}

// ---------------------------------------------------------------- version history

const KEEP_REVISIONS = 40;
const AUTOSAVE_REVISION_EVERY_MS = 10 * 60 * 1000;

async function addRevision(articleId: ObjectId, by: string, reason: RevisionDoc["reason"], fields: ArticleFields) {
  const { revisions } = await journalDb();
  const last = await revisions.findOne({ articleId }, { sort: { at: -1 } });
  if (last && same(withDefaults(last.fields), fields)) return;
  if (reason === "autosave" && last && Date.now() - last.at.getTime() < AUTOSAVE_REVISION_EVERY_MS) return;
  await revisions.insertOne({ _id: new ObjectId(), articleId, at: new Date(), by, reason, fields });
  const old = await revisions.find({ articleId }, { sort: { at: -1 }, skip: KEEP_REVISIONS, projection: { _id: 1 } }).toArray();
  if (old.length) await revisions.deleteMany({ _id: { $in: old.map((o) => o._id) } });
}

export type RevisionItem = { id: string; at: string; by: string; reason: RevisionDoc["reason"]; title: string; words: number };
export async function listRevisions(id: string): Promise<RevisionItem[]> {
  const { revisions } = await journalDb();
  return (await revisions.find({ articleId: oid(id) }, { sort: { at: -1 }, limit: KEEP_REVISIONS }).toArray()).map((r) => ({
    id: r._id.toHexString(), at: r.at.toISOString(), by: r.by, reason: r.reason, title: r.fields.title, words: contentFacts(r.fields.content).words,
  }));
}

/** Makes a saved version the draft again. The current draft is kept in the history first. */
export async function restoreRevision(id: string, revisionId: string, actor: string): Promise<StudioArticle> {
  const { articles, revisions } = await journalDb();
  const _id = oid(id);
  const rev = await revisions.findOne({ _id: oid(revisionId), articleId: _id });
  if (!rev) throw new ArticleValidationError("id", "That version no longer exists");
  const doc = await articles.findOne({ _id });
  if (!doc) throw new ArticleValidationError("id", "This article no longer exists");
  if (doc.status === "archived") throw new ArticleValidationError("id", "Restore the article from the archive first");
  const fields = validateArticle(withDefaults(rev.fields) as unknown as Record<string, unknown>, siteUrl());
  await assertSlugFree(_id, fields.slug);
  await addRevision(_id, actor, "before-restore", withDefaults(doc.draft));
  const d = await articles.findOneAndUpdate({ _id }, { $set: { draft: fields, savedAt: new Date(), savedBy: actor } }, { returnDocument: "after" });
  return toStudio(d!);
}

// ---------------------------------------------------------------- saving and publishing

export async function saveDraft(id: string, input: Record<string, unknown>, actor: string, opts: { autosave?: boolean } = {}): Promise<StudioArticle> {
  const { articles } = await journalDb();
  const _id = oid(id);
  const draft = validateArticle(input, siteUrl());
  const cur = await articles.findOne({ _id }, { projection: { status: 1 } });
  if (!cur) throw new ArticleValidationError("id", "This article no longer exists");
  if (cur.status === "archived") throw new ArticleValidationError("id", "This article is archived. Restore it to edit it.");
  await assertSlugFree(_id, draft.slug);
  const d = await articles.findOneAndUpdate({ _id }, { $set: { draft, savedAt: new Date(), savedBy: actor } }, { returnDocument: "after" });
  if (!d) throw new ArticleValidationError("id", "This article no longer exists");
  await addRevision(_id, actor, opts.autosave ? "autosave" : "save", draft);
  return toStudio(d);
}

/** Puts the saved draft on the Journal. Returns the old and new addresses (they differ if the slug changed). */
export async function publish(id: string, actor: string): Promise<{ article: StudioArticle; oldSlug: string | null; slug: string }> {
  const { articles } = await journalDb();
  const _id = oid(id);
  const doc = await articles.findOne({ _id });
  if (!doc) throw new ArticleValidationError("id", "This article no longer exists");
  if (doc.status === "archived") throw new ArticleValidationError("id", "This article is archived. Restore it before publishing.");
  const now = new Date();
  const checked = validateArticle(withDefaults(doc.draft) as unknown as Record<string, unknown>, siteUrl(), { forPublish: true, now });
  await assertSlugFree(_id, checked.slug);
  const live: ArticleFields = { ...checked, publishedAt: checked.publishedAt || doc.live?.publishedAt || now.toISOString() };
  const d = await articles.findOneAndUpdate({ _id }, { $set: { draft: live, live, status: "published", liveAt: now, liveBy: actor } }, { returnDocument: "after" });
  await addRevision(_id, actor, "publish", live);
  // Only an address that was actually public needs a redirect when it changes
  const oldSlug = doc.status === "published" && doc.live && doc.live.slug !== live.slug ? doc.live.slug : null;
  return { article: toStudio(d!), oldSlug, slug: live.slug };
}

export async function unpublish(id: string, actor: string): Promise<StudioArticle> {
  const { articles } = await journalDb();
  const d = await articles.findOneAndUpdate({ _id: oid(id), status: "published" }, { $set: { status: "unpublished", liveAt: new Date(), liveBy: actor } }, { returnDocument: "after" });
  if (!d) throw new ArticleValidationError("id", "Only a published article can be unpublished");
  return toStudio(d);
}

/** Moves an article out of the working list. A published one is taken off the Journal first. */
export async function archive(id: string, actor: string): Promise<StudioArticle> {
  const { articles } = await journalDb();
  const d = await articles.findOneAndUpdate({ _id: oid(id), status: { $ne: "archived" } }, { $set: { status: "archived", savedAt: new Date(), savedBy: actor } }, { returnDocument: "after" });
  if (!d) throw new ArticleValidationError("id", "This article is already archived");
  return toStudio(d);
}

/** Back from the archive, as a draft (or "unpublished" if it had been published). Never straight onto the Journal. */
export async function restoreFromArchive(id: string, actor: string): Promise<StudioArticle> {
  const { articles } = await journalDb();
  const _id = oid(id);
  const doc = await articles.findOne({ _id, status: "archived" });
  if (!doc) throw new ArticleValidationError("id", "This article is not archived");
  const d = await articles.findOneAndUpdate({ _id }, { $set: { status: doc.live ? "unpublished" : "draft", savedAt: new Date(), savedBy: actor } }, { returnDocument: "after" });
  return toStudio(d!);
}

/** Deletes an article and its history. A published article must be unpublished or archived first. */
export async function deleteArticle(id: string): Promise<{ title: string }> {
  const { articles, revisions } = await journalDb();
  const _id = oid(id);
  const doc = await articles.findOne({ _id }, { projection: { status: 1, "draft.title": 1 } });
  if (!doc) throw new ArticleValidationError("id", "This article no longer exists");
  if (doc.status === "published") throw new ArticleValidationError("id", "Unpublish or archive the article before deleting it");
  await articles.deleteOne({ _id, status: { $ne: "published" } });
  await revisions.deleteMany({ articleId: _id });
  return { title: doc.draft?.title ?? "" };
}

/** The saved draft, for the protected preview. */
export async function previewArticle(id: string) {
  const { articles } = await journalDb();
  const d = await articles.findOne({ _id: oid(id) });
  if (!d) return null;
  const fields = withDefaults(d.draft);
  return { id: d._id.toHexString(), fields: { ...fields, content: withImageSizes(fields.content, await mediaSizes()) }, status: d.status, savedAt: d.savedAt.toISOString() };
}

/** Width and height of every uploaded image, by address. */
export async function mediaSizes(): Promise<Map<string, { width: number; height: number }>> {
  const { db } = await journalDb();
  const files = await db.collection(`${BUCKET}.files`).find({}, { projection: { metadata: 1 } }).toArray();
  return new Map(files.map((f) => { const m = f.metadata as MediaMeta; return [`/media/${f._id.toHexString()}.${m.kind}`, { width: m.width, height: m.height }]; }));
}

// ---------------------------------------------------------------- images (GridFS bucket "journal_media")

export type MediaItem = {
  id: string; src: string; width: number; height: number; bytes: number; uploadedAt: string;
  kind: ImageKind; alt: string; title: string; uploadedBy: string;
};
type MediaMeta = { kind: ImageKind; width: number; height: number; sha256: string; uploadedBy: string; alt?: string; title?: string };
const BUCKET = "journal_media";
const UNSAFE_TEXT = /[\u0000-\u001f\u007f<>]/;

const toItem = (f: { _id: ObjectId; length: number; uploadDate: Date; metadata?: unknown }): MediaItem => {
  const m = f.metadata as MediaMeta;
  return {
    id: f._id.toHexString(), src: `/media/${f._id.toHexString()}.${m.kind}`, width: m.width, height: m.height, bytes: f.length,
    uploadedAt: f.uploadDate.toISOString(), kind: m.kind, alt: m.alt ?? "", title: m.title ?? "", uploadedBy: m.uploadedBy,
  };
};

/** Stores a checked image; the same file uploaded again is reused. */
export async function storeImage(bytes: Uint8Array, actor: string, details: { alt?: string; title?: string } = {}): Promise<MediaItem> {
  const { db } = await journalDb();
  const info = checkUpload(bytes);
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const files = db.collection(`${BUCKET}.files`);
  const existing = await files.findOne({ "metadata.sha256": sha256 });
  if (existing) return toItem(existing as never);
  const id = new ObjectId();
  const meta: MediaMeta = { kind: info.kind, width: info.width, height: info.height, sha256, uploadedBy: actor, alt: cleanDetail(details.alt, 250), title: cleanDetail(details.title, 120) };
  await new Promise<void>((resolve, reject) => {
    const up = new GridFSBucket(db, { bucketName: BUCKET }).openUploadStreamWithId(id, `${id.toHexString()}.${info.kind}`, { metadata: meta });
    up.once("finish", () => resolve());
    up.once("error", reject);
    up.end(Buffer.from(bytes));
  });
  return toItem({ _id: id, length: bytes.length, uploadDate: new Date(), metadata: meta });
}

function cleanDetail(v: unknown, max: number): string {
  if (v === undefined || v === null) return "";
  if (typeof v !== "string") throw new ArticleValidationError("media", "Must be text");
  if (UNSAFE_TEXT.test(v)) throw new ArticleValidationError("media", "Angle brackets and control characters are not allowed");
  const s = v.replace(/\s+/g, " ").trim();
  if (s.length > max) throw new ArticleValidationError("media", `At most ${max} characters`);
  return s;
}

export async function listMedia(limit = 500): Promise<MediaItem[]> {
  const { db } = await journalDb();
  return (await db.collection(`${BUCKET}.files`).find({}, { sort: { uploadDate: -1 }, limit }).toArray()).map((r) => toItem(r as never));
}

/** Library alt text and title: the default alt text whenever the image is chosen. */
export async function updateMedia(id: string, details: { alt?: unknown; title?: unknown }): Promise<MediaItem> {
  const { db } = await journalDb();
  const f = await db.collection(`${BUCKET}.files`).findOneAndUpdate(
    { _id: oid(id) },
    { $set: { "metadata.alt": cleanDetail(details.alt, 250), "metadata.title": cleanDetail(details.title, 120) } },
    { returnDocument: "after" },
  );
  if (!f) throw new ArticleValidationError("media", "This image no longer exists");
  return toItem(f as never);
}

/**
 * Where each image is used: article covers, social images and bodies (drafts, published versions and
 * saved versions in the history, so restoring one never brings back a missing image) and page SEO.
 */
export async function mediaUsage(extra: { src: string; where: string }[] = []): Promise<Map<string, string[]>> {
  const { articles, revisions } = await journalDb();
  const out = new Map<string, string[]>();
  const add = (src: string, where: string) => {
    if (!src) return;
    const list = out.get(src) ?? [];
    if (!list.includes(where)) list.push(where);
    out.set(src, list);
  };
  for (const d of await articles.find({}, { projection: { draft: 1, live: 1 } }).toArray()) {
    for (const f of [d.draft, d.live]) {
      if (!f) continue;
      const name = `Article “${d.draft?.title || "Untitled"}”`;
      add(f.coverImage, name);
      add(f.ogImage, name);
      for (const img of contentFacts(f.content).images) add(img.src, name);
    }
  }
  const titles = new Map((await articles.find({}, { projection: { "draft.title": 1 } }).toArray()).map((d) => [d._id.toHexString(), d.draft?.title || "Untitled"]));
  for (const r of await revisions.find({}, { projection: { articleId: 1, "fields.coverImage": 1, "fields.ogImage": 1, "fields.content": 1 } }).toArray()) {
    const name = `Version history of “${titles.get(r.articleId.toHexString()) ?? "a deleted article"}”`;
    add(r.fields.coverImage, name);
    add(r.fields.ogImage, name);
    for (const img of contentFacts(r.fields.content).images) add(img.src, name);
  }
  for (const e of extra) add(e.src, e.where);
  return out;
}

/** Deletes an image that nothing uses. */
export async function deleteMedia(id: string, usage: Map<string, string[]>): Promise<void> {
  const { db } = await journalDb();
  const _id = oid(id);
  const f = await db.collection(`${BUCKET}.files`).findOne({ _id });
  if (!f) throw new ArticleValidationError("media", "This image no longer exists");
  const src = toItem(f as never).src;
  const used = usage.get(src);
  if (used?.length) throw new ArticleValidationError("media", `In use: ${used.slice(0, 3).join(", ")}${used.length > 3 ? "…" : ""}. Remove it there first.`);
  await new GridFSBucket(db, { bucketName: BUCKET }).delete(_id);
}

/** The file behind /media/<id>.<ext>; the extension must match the stored type. */
export async function readImage(id: string, ext: string): Promise<{ bytes: Buffer; mime: string } | null> {
  if (!isId(id)) return null;
  const { db } = await journalDb();
  const f = await db.collection(`${BUCKET}.files`).findOne({ _id: new ObjectId(id) });
  const kind = (f?.metadata as MediaMeta | undefined)?.kind;
  if (!f || !kind || kind !== ext) return null;
  const chunks: Buffer[] = [];
  for await (const c of new GridFSBucket(db, { bucketName: BUCKET }).openDownloadStream(new ObjectId(id))) chunks.push(c as Buffer);
  return { bytes: Buffer.concat(chunks), mime: MIME[kind] };
}
