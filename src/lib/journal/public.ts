import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { withDefaults, type PublicArticle } from "./article";
import { withImageSizes } from "./content";
import { mediaSizes } from "./store";
import { journalConfigured, journalDb } from "./db";

/**
 * What the public Journal reads: published versions only, never drafts. Cached and tagged
 * "journal"; the studio refreshes the tag whenever it publishes, unpublishes or deletes, so a new
 * article appears without a redeploy. Without a database the Journal is empty.
 */
export const JOURNAL_TAG = "journal";

export async function publishedArticles(): Promise<PublicArticle[]> {
  "use cache";
  cacheTag(JOURNAL_TAG);
  cacheLife("max");
  if (!journalConfigured()) return [];
  try {
    const { articles } = await journalDb();
    const docs = await articles.find({ status: "published", live: { $ne: null } }, { projection: { live: 1, liveAt: 1 }, sort: { "live.publishedAt": -1 } }).toArray();
    const sizes = await mediaSizes();
    return docs.map((d) => ({ ...withDefaults(d.live), content: withImageSizes(withDefaults(d.live).content, sizes), id: d._id.toHexString(), updatedAt: (d.liveAt ?? new Date()).toISOString() }));
  } catch (e) {
    // While building, an unreachable database leaves the Journal empty rather than failing the build;
    // at request time the error surfaces (and the last good page keeps being served).
    if (process.env.NEXT_PHASE === "phase-production-build") {
      console.warn("Journal: database unavailable during build; the Journal is built empty.", (e as Error).message);
      return [];
    }
    throw e;
  }
}

export async function articleBySlug(slug: string): Promise<PublicArticle | null> {
  "use cache";
  cacheTag(JOURNAL_TAG);
  cacheLife("max");
  return (await publishedArticles()).find((a) => a.slug === slug) ?? null;
}
