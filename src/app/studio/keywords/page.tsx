import type { Metadata } from "next";
import KeywordPlanner from "@/components/studio/KeywordPlanner";
import SetupNote from "@/components/studio/SetupNote";
import { descriptionOf, seoTitleOf } from "@/lib/journal/article";
import { requireUser } from "@/lib/journal/auth";
import { journalConfigured } from "@/lib/journal/db";
import { atLeast } from "@/lib/journal/roles";
import { listArticles } from "@/lib/journal/store";
import { PAGE_TARGETS, keywordUses, primaryConflicts } from "@/lib/seo/keywords";
import { PAGES, effectivePageSeo } from "@/lib/seo/pages";
import { readSetting } from "@/lib/seo/settings";

export const metadata: Metadata = { title: "Keywords" };

export default async function Page() {
  const u = await requireUser("editor");
  if (!journalConfigured()) return <SetupNote />;
  const [list, articles, pages] = await Promise.all([readSetting("keywords"), listArticles(), readSetting("pages")]);
  const live = articles.filter((a) => a.status !== "archived");
  const art = live.map((a) => ({ id: a.id, title: a.draft.title, focus: a.draft.focusKeyword, secondary: a.draft.secondaryKeywords, seoTitle: seoTitleOf(a.draft), description: descriptionOf(a.draft) }));
  const pg = PAGES.map((p) => { const s = effectivePageSeo(p.key, pages); return { label: p.label, title: s.title, description: s.description }; });
  const targets = [...PAGE_TARGETS.map((t) => ({ id: t.id, label: t.label })), ...live.map((a) => ({ id: `article:${a.id}`, label: `Article: ${a.draft.title || "Untitled"}` }))];
  const conflicts = primaryConflicts(list);
  return (
    <main className="sd-main">
      <h1>Keywords</h1>
      <p className="sd-muted">Plan which searches each page or article should answer. “In use” shows where a keyword actually appears now. Search volumes, difficulty and rankings are not shown: they need an authorised data source such as Search Console.</p>
      <KeywordPlanner
        rows={list.map((k) => ({ ...k, uses: keywordUses(k.keyword, art, pg), conflict: conflicts.has(k.keyword) }))}
        targets={targets} canEdit={atLeast(u.role, "seo")} />
    </main>
  );
}
