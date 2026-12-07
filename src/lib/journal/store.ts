import "server-only";
import { createHash } from "node:crypto";
import { GridFSBucket, ObjectId } from "mongodb";
import { site } from "@/lib/site";
import { ArticleValidationError, emptyArticle, validateArticle, type ArticleFields, type ArticleStatus } from "./article";
import { journalDb, type ArticleDoc } from "./db";
import { MIME, checkUpload, type ImageKind } from "./media";

/** Writes and studio reads. The public pages read through public.ts (cached) instead. */

const siteUrl = () => new URL(site.url);
const oid = (id: string) => {
  if (!/^[0-9a-f]{24}$/.test(id)) throw new ArticleValidationError("id", "Unknown article");
  return new ObjectId(id);
};
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export type StudioArticle = {
  id: string;
  draft: ArticleFields;
  status: ArticleStatus;
  /** The draft differs from what is on the Journal. */
  changed: boolean;
  liveSlug: string | null;
  savedAt: string;
  savedBy: string;
  liveAt: string | null;
};

const toStudio = (d: ArticleDoc): StudioArticle => ({
  id: d._id.toHexString(),
  draft: d.draft,
  status: d.status,
  changed: !d.live || !same(d.draft, d.live),
  liveSlug: d.live?.slug ?? null,
  savedAt: d.savedAt.toISOString(),
  savedBy: d.savedBy,
  liveAt: d.liveAt?.toISOString() ?? null,
});

export async function listArticles(): Promise<StudioArticle[]> {
  const { articles } = await journalDb();
  return (await articles.find({}, { sort: { savedAt: -1 }, limit: 500 }).toArray()).map(toStudio);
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

export async function saveDraft(id: string, input: Record<string, unknown>, actor: string): Promise<StudioArticle> {
  const { articles } = await journalDb();
  const _id = oid(id);
  const draft = validateArticle(input, siteUrl());
  await assertSlugFree(_id, draft.slug);
  const d = await articles.findOneAndUpdate({ _id }, { $set: { draft, savedAt: new Date(), savedBy: actor } }, { returnDocument: "after" });
  if (!d) throw new ArticleValidationError("id", "This article no longer exists");
  return toStudio(d);
}

/** Puts the saved draft on the Journal. Returns the slugs whose pages changed (old and new). */
export async function publish(id: string, actor: string): Promise<{ article: StudioArticle; slugs: string[] }> {
  const { articles } = await journalDb();
  const _id = oid(id);
  const doc = await articles.findOne({ _id });
  if (!doc) throw new ArticleValidationError("id", "This article no longer exists");
  const now = new Date();
  const checked = validateArticle(doc.draft as unknown as Record<string, unknown>, siteUrl(), { forPublish: true, now });
  await assertSlugFree(_id, checked.slug);
  const live: ArticleFields = { ...checked, publishedAt: checked.publishedAt || doc.live?.publishedAt || now.toISOString() };
  const d = await articles.findOneAndUpdate({ _id }, { $set: { draft: live, live, status: "published", liveAt: now, liveBy: actor } }, { returnDocument: "after" });
  return { article: toStudio(d!), slugs: [...new Set([doc.live?.slug, live.slug].filter(Boolean) as string[])] };
}

export async function unpublish(id: string, actor: string): Promise<{ article: StudioArticle; slugs: string[] }> {
  const { articles } = await journalDb();
  const d = await articles.findOneAndUpdate({ _id: oid(id), live: { $ne: null } }, { $set: { status: "unpublished", liveAt: new Date(), liveBy: actor } }, { returnDocument: "after" });
  if (!d) throw new ArticleValidationError("id", "Only a published article can be unpublished");
  return { article: toStudio(d), slugs: d.live ? [d.live.slug] : [] };
}

export async function deleteArticle(id: string): Promise<string[]> {
  const { articles } = await journalDb();
  const d = await articles.findOneAndDelete({ _id: oid(id) });
  return d?.live ? [d.live.slug] : [];
}

/** The saved draft, for the protected preview. */
export async function previewArticle(id: string) {
  const { articles } = await journalDb();
  const d = await articles.findOne({ _id: oid(id) });
  return d ? { id: d._id.toHexString(), fields: d.draft, status: d.status, savedAt: d.savedAt.toISOString() } : null;
}

// ---------------------------------------------------------------- images (GridFS bucket "journal_media")

export type MediaItem = { id: string; src: string; width: number; height: number; bytes: number; uploadedAt: string };
type MediaMeta = { kind: ImageKind; width: number; height: number; sha256: string; uploadedBy: string };
const BUCKET = "journal_media";

const toItem = (f: { _id: ObjectId; length: number; uploadDate: Date; metadata?: unknown }): MediaItem => {
  const m = f.metadata as MediaMeta;
  return { id: f._id.toHexString(), src: `/media/${f._id.toHexString()}.${m.kind}`, width: m.width, height: m.height, bytes: f.length, uploadedAt: f.uploadDate.toISOString() };
};

/** Stores a checked image; the same file uploaded again is reused. */
export async function storeImage(bytes: Uint8Array, actor: string): Promise<MediaItem> {
  const { db } = await journalDb();
  const info = checkUpload(bytes);
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const files = db.collection(`${BUCKET}.files`);
  const existing = await files.findOne({ "metadata.sha256": sha256 });
  if (existing) return toItem(existing as never);
  const id = new ObjectId();
  const meta: MediaMeta = { kind: info.kind, width: info.width, height: info.height, sha256, uploadedBy: actor };
  await new Promise<void>((resolve, reject) => {
    const up = new GridFSBucket(db, { bucketName: BUCKET }).openUploadStreamWithId(id, `${id.toHexString()}.${info.kind}`, { metadata: meta });
    up.once("finish", () => resolve());
    up.once("error", reject);
    up.end(Buffer.from(bytes));
  });
  return toItem({ _id: id, length: bytes.length, uploadDate: new Date(), metadata: meta });
}

export async function listMedia(limit = 120): Promise<MediaItem[]> {
  const { db } = await journalDb();
  return (await db.collection(`${BUCKET}.files`).find({}, { sort: { uploadDate: -1 }, limit }).toArray()).map((r) => toItem(r as never));
}

/** The file behind /media/<id>.<ext>; the extension must match the stored type. */
export async function readImage(id: string, ext: string): Promise<{ bytes: Buffer; mime: string } | null> {
  if (!/^[0-9a-f]{24}$/.test(id)) return null;
  const { db } = await journalDb();
  const f = await db.collection(`${BUCKET}.files`).findOne({ _id: new ObjectId(id) });
  const kind = (f?.metadata as MediaMeta | undefined)?.kind;
  if (!f || !kind || kind !== ext) return null;
  const chunks: Buffer[] = [];
  for await (const c of new GridFSBucket(db, { bucketName: BUCKET }).openDownloadStream(new ObjectId(id))) chunks.push(c as Buffer);
  return { bytes: Buffer.concat(chunks), mime: MIME[kind] };
}
