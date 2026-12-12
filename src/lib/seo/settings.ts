import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Metadata } from "next";
import { branches, shown, type Branch } from "@/data/locations";
import { journalConfigured, journalDb } from "@/lib/journal/db";
import { ogImage as sharedOgImage, site } from "@/lib/site";
import { mergeBusiness, telHref, type BusinessInfo, type BusinessOverrides } from "./business";
import { effectivePageSeo, pageByKey, type PageKey, type PageSeoOverrides } from "./pages";
import type { CrawlReport } from "./crawler";
import type { Keyword } from "./keywords";
import type { Redirect } from "./redirects";

/**
 * Studio settings in the Journal database (collection studio_settings): page SEO, business details
 * and redirects. The public site reads them through cached functions tagged "seo-settings"; saving
 * in the studio refreshes that tag, so changes appear without a redeploy. Without a database, or if
 * it cannot be reached, the site uses its built-in defaults: nothing on the site depends on it.
 */
export const SEO_TAG = "seo-settings";
type Settings = { pages: PageSeoOverrides; business: BusinessOverrides; redirects: Redirect[]; keywords: Keyword[]; crawl: CrawlReport | null };
export type SettingKey = keyof Settings;

const EMPTY: Settings = { pages: {}, business: {}, redirects: [], keywords: [], crawl: null };

/** Studio reads: always current, errors surface. */
export async function readSetting<K extends SettingKey>(key: K): Promise<Settings[K]> {
  const { settings } = await journalDb();
  const d = await settings.findOne({ _id: key });
  return (d?.value as Settings[K] | undefined) ?? EMPTY[key];
}

export async function writeSetting<K extends SettingKey>(key: K, value: Settings[K], actor: string) {
  const { settings } = await journalDb();
  await settings.updateOne({ _id: key }, { $set: { value, savedAt: new Date(), savedBy: actor } }, { upsert: true });
}

/** Public reads: cached until the studio changes something; the defaults if the database is unavailable. */
async function publicSetting<K extends SettingKey>(key: K): Promise<Settings[K]> {
  "use cache";
  cacheTag(SEO_TAG);
  if (!journalConfigured()) { cacheLife("max"); return EMPTY[key]; }
  try {
    const v = await readSetting(key);
    cacheLife("max");
    return v;
  } catch (e) {
    console.warn(`SEO settings (${key}) unavailable; using the defaults.`, (e as Error).message);
    cacheLife("minutes");
    return EMPTY[key];
  }
}

export const publicRedirects = () => publicSetting("redirects");

// ---------------------------------------------------------------- page metadata

/**
 * A page's metadata: the studio's title, description and sharing fields over the defaults. The
 * canonical address never changes. Staging noindex (site.indexable) always wins over the studio.
 */
export async function pageMetadata(key: PageKey): Promise<Metadata> {
  const p = effectivePageSeo(key, await publicSetting("pages"));
  const { path } = pageByKey(key);
  const ogTitle = p.ogTitle || (key === "home" ? p.title : `${p.title} | CAFE360`);
  const images = p.ogImage ? [{ url: p.ogImage }] : [sharedOgImage];
  return {
    title: key === "home" ? { absolute: p.title } : p.title,
    description: p.description,
    alternates: { canonical: path },
    openGraph: { title: ogTitle, description: p.ogDescription || p.description, url: path, siteName: site.name, type: "website", locale: "en_AE", images },
    ...(p.noindex && site.indexable ? { robots: { index: false, follow: true } } : {}),
  };
}

/** Pages the studio has marked noindex (left out of the sitemap). */
export async function noindexPaths(): Promise<Set<string>> {
  const o = await publicSetting("pages");
  return new Set((Object.keys(o) as PageKey[]).filter((k) => o[k]?.noindex).map((k) => pageByKey(k).path));
}

// ---------------------------------------------------------------- business details

const confirmed = (value: string, href?: string) => ({ status: "confirmed" as const, value, ...(href ? { href } : {}) });

/** The details CAFE360 confirmed (src/data/locations.ts), as editable fields. */
export function businessDefaults(): BusinessInfo {
  const b = branches[0];
  return {
    description: "",
    address: shown(b.address) ?? "",
    streetAddress: "47XV+XQ2, Muscat St, Polo Residence, Meydan, Prime Fitness Gym building, Nad Al Sheba 1",
    phone: shown(b.phone) ?? "",
    email: shown(b.email) ?? "",
    hoursText: shown(b.hours) ?? "",
    opens: "07:00",
    closes: "23:00",
    instagram: "",
    facebook: "",
    tiktok: "",
  };
}

/** The business details the site shows and describes to search engines. */
export async function business(): Promise<{ info: BusinessInfo; branch: Branch; socials: { label: string; url: string }[] }> {
  const info = mergeBusiness(businessDefaults(), await publicSetting("business"));
  const b = branches[0];
  const branch: Branch = {
    ...b,
    address: info.address ? confirmed(info.address) : b.address,
    hours: info.hoursText ? confirmed(info.hoursText) : b.hours,
    phone: info.phone ? confirmed(info.phone, telHref(info.phone)) : b.phone,
    email: info.email ? confirmed(info.email, `mailto:${info.email}`) : b.email,
  };
  const socials = ([["Instagram", info.instagram], ["Facebook", info.facebook], ["TikTok", info.tiktok]] as const).flatMap(([label, url]) => (url ? [{ label, url }] : []));
  return { info, branch, socials };
}
