import "server-only";
import { MongoClient, type Collection, type Db, type ObjectId } from "mongodb";
import type { ArticleFields, ArticleStatus } from "./article";

/**
 * The Journal's storage: MongoDB (the same kind of database SEO Studio uses, e.g. a free Atlas
 * cluster), in its own database with its own user. Nothing is ever written to the server's disk,
 * so it works on Vercel. Set JOURNAL_MONGODB_URI; JOURNAL_DB_NAME is optional (cafe360_journal).
 * Without a database the public Journal is simply empty and the studio says what is missing.
 */
export interface ArticleDoc {
  _id: ObjectId;
  /** The latest saved edits. Never shown publicly. */
  draft: ArticleFields;
  /** The version on the Journal (kept when unpublished, so it can go back up). */
  live: ArticleFields | null;
  status: ArticleStatus;
  createdAt: Date;
  createdBy: string;
  /** Draft last saved */
  savedAt: Date;
  savedBy: string;
  /** Published version last changed */
  liveAt: Date | null;
  liveBy: string | null;
}

export interface LogDoc {
  at: Date;
  actor: string;
  action: string;
  target: string | null;
  ok: boolean;
  /** A short human description, e.g. the article title. */
  note?: string;
}

/** A saved copy of an article's draft, for version history. The newest 40 per article are kept. */
export interface RevisionDoc {
  _id: ObjectId;
  articleId: ObjectId;
  at: Date;
  by: string;
  reason: "save" | "autosave" | "publish" | "before-restore" | "duplicate";
  fields: ArticleFields;
}

/** Studio settings, one document each: page SEO, business details, redirects. */
export interface SettingDoc {
  _id: string;
  value: unknown;
  savedAt: Date;
  savedBy: string;
}

export const journalConfigured = () => !!process.env.JOURNAL_MONGODB_URI?.trim();

type Handles = { db: Db; articles: Collection<ArticleDoc>; log: Collection<LogDoc>; revisions: Collection<RevisionDoc>; settings: Collection<SettingDoc> };
const g = globalThis as unknown as { __c360Journal?: Promise<Handles> };

async function connect(): Promise<Handles> {
  const uri = process.env.JOURNAL_MONGODB_URI?.trim();
  if (!uri) throw new Error("JOURNAL_MONGODB_URI is not set");
  const client = new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000, appName: "cafe360-journal" });
  await client.connect();
  const db = client.db(process.env.JOURNAL_DB_NAME?.trim() || "cafe360_journal");
  const articles = db.collection<ArticleDoc>("articles");
  const log = db.collection<LogDoc>("journal_log");
  const revisions = db.collection<RevisionDoc>("article_revisions");
  const settings = db.collection<SettingDoc>("studio_settings");
  await Promise.all([
    articles.createIndex({ status: 1, "live.publishedAt": -1 }),
    articles.createIndex({ "live.slug": 1 }),
    articles.createIndex({ "draft.slug": 1 }),
    log.createIndex({ at: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 }),
    log.createIndex({ actor: 1, action: 1, at: -1 }),
    revisions.createIndex({ articleId: 1, at: -1 }),
  ]);
  return { db, articles, log, revisions, settings };
}

/** One connection per server process, reused across requests. */
export function journalDb(): Promise<Handles> {
  if (!g.__c360Journal) g.__c360Journal = connect().catch((e) => { g.__c360Journal = undefined; throw e; });
  return g.__c360Journal;
}
