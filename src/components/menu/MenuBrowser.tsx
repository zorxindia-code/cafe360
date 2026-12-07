"use client";
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useSearchParams } from "next/navigation";
import { gsap } from "@/lib/gsap";
import { appReady } from "@/lib/reveal";
import { paletteVar, type PaletteName } from "@/lib/palette";
import { MAX_QUERY, normalizeQuery, searchProducts } from "@/lib/menu-search";
import type { PublicProduct } from "@/lib/catalogue";
import { allColour, colourOf } from "@/data/category-colours";
import { menu, menuCategories, tileTone } from "@/data/menu";
import type { Product } from "@/data/products";
import MenuCard from "./MenuCard";

const PAGE = 24;
const WAIT = 300; // ms after the last keystroke before the server is asked
const known = new Map(menu.map((p) => [p.id, p]));
const colour = (name: PaletteName) => `var(${paletteVar(name)})`;

type FromUrl = { cat: string; q: string; ready: boolean };

/**
 * The menu as the address asks for it (?category=…&q=…).
 *
 * The list itself is rendered on the server for the plain address and hydrated in place; only the
 * small reader of the address waits for the browser. (Reading the address around the whole list
 * would make React throw the server's 96 cards away and build them again on every visit.) A category
 * or a search in the address is applied right after hydration; the loader waits for it.
 */
export default function MenuFromUrl() {
  const [url, setUrl] = useState<FromUrl>({ cat: "", q: "", ready: false });
  useEffect(() => { if (url.ready) appReady(); }, [url.ready]);
  const list = useMemo(() => <MenuBrowser cat={url.cat} initialQuery={url.q} />, [url.cat, url.q]);
  return (
    <>
      <Suspense fallback={null}><UrlReader onChange={setUrl} /></Suspense>
      {list}
    </>
  );
}

function UrlReader({ onChange }: { onChange: (f: (u: FromUrl) => FromUrl) => void }) {
  const params = useSearchParams();
  const slug = params.get("category") ?? "";
  const cat = menuCategories.some((c) => c.slug === slug) ? slug : "";
  const q = params.get("q") ?? "";
  // The search box owns the query after the first read; the address only follows it
  useLayoutEffect(() => onChange((u) => {
    const next = { cat, q: u.ready ? u.q : q, ready: true };
    return u.ready && u.cat === next.cat && u.q === next.q ? u : next;
  }), [cat, q, onChange]);
  return null;
}

/** The address follows the category and the search, so a refresh or a shared link shows the same */
const writeUrl = (change: { category?: string; q?: string }) => {
  const sp = new URLSearchParams(window.location.search);
  for (const [k, v] of Object.entries(change)) {
    const tidy = (v ?? "").trim().replace(/\s+/g, " ");
    if (tidy) sp.set(k, tidy); else sp.delete(k);
  }
  const qs = sp.toString();
  const next = qs ? `/menu?${qs}` : "/menu";
  if (next !== window.location.pathname + window.location.search) window.history.replaceState(null, "", next);
};

/**
 * The menu: search, categories and products.
 *
 * Search answers twice. While the visitor types, the products already on the page are filtered at
 * once (lib/menu-search.ts). A moment after they stop, the same search goes to the server
 * (GET /api/products/search, same rules); its answer replaces the list only if it is still the
 * answer to what is in the box, and only if it differs. Each new keystroke cancels the request
 * before it. If the server cannot be reached, the instant results simply stay.
 */
export function MenuBrowser({ cat, initialQuery = "" }: { cat: string; initialQuery?: string }) {
  const [q, setQ] = useState(initialQuery);
  // A search in the address arrives just after hydration
  const [asked, setAsked] = useState(initialQuery);
  if (asked !== initialQuery) { setAsked(initialQuery); if (initialQuery) setQ(initialQuery); }
  const [limit, setLimit] = useState(PAGE);
  const [openId, setOpenId] = useState<string | null>(null);
  const [closing, setClosing] = useState<readonly string[]>([]);
  const [server, setServer] = useState<{ key: string; list: Product[] } | null>(null);
  const [failed, setFailed] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const urlTimer = useRef(0);

  const query = normalizeQuery(q);
  const key = `${cat}|${query}`;
  const local = useMemo(() => searchProducts(menu, { q: query, category: cat }), [query, cat]);
  const confirmed = query && server?.key === key ? server.list : null;
  const found = confirmed ?? local;
  const visible = useMemo(() => found.slice(0, limit), [found, limit]);
  const source = !query ? "local" : confirmed ? "server" : failed === key ? "fallback" : "local";

  // The server's check, a moment after typing stops; a newer search cancels it
  useEffect(() => {
    if (!query) return; // nothing typed: the category's own list is already exact
    const ask = new AbortController();
    const timer = window.setTimeout(() => {
      const sp = new URLSearchParams({ q: query });
      if (cat) sp.set("category", cat);
      fetch(`/api/products/search?${sp}`, { signal: ask.signal, headers: { accept: "application/json" } })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`search answered ${r.status}`))))
        .then((data: { products?: PublicProduct[] }) => {
          if (!Array.isArray(data.products)) throw new Error("search answered without products");
          // Each product once, as the very objects already on the page: when the server agrees with
          // the instant results, the cards stay exactly as they are
          const unique = [...new Map(data.products.map((x) => [x.id, x])).values()];
          const list = unique.map((x) => known.get(x.id) ?? (x as Product));
          setServer({ key: `${cat}|${query}`, list });
          setOpenId((id) => (id && !list.some((p) => p.id === id) ? null : id));
        })
        .catch(() => { if (!ask.signal.aborted) setFailed(`${cat}|${query}`); });
    }, WAIT);
    return () => { window.clearTimeout(timer); ask.abort(); };
  }, [cat, query]);

  useEffect(() => () => window.clearTimeout(urlTimer.current), []);

  // Escape closes the open details, wherever the focus is (the cards handle it from inside)
  useEffect(() => {
    if (!openId) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || e.target instanceof HTMLInputElement || document.documentElement.hasAttribute("data-menu")) return;
      setClosing((c) => [...c.filter((x) => x !== openId), openId]);
      setOpenId(null);
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [openId]);

  // Products that join the list (another search, another category, Show more) rise in gently
  const ids = visible.map((p) => p.id).join(" ");
  const shownBefore = useRef<string | null>(null);
  useLayoutEffect(() => {
    const before = shownBefore.current;
    shownBefore.current = ids;
    const el = grid.current;
    if (before === null || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const had = new Set(before.split(" "));
    const fresh = [...el.children].filter((c) => !(c as HTMLElement).hidden && !had.has((c as HTMLElement).dataset.id ?? ""));
    if (fresh.length) gsap.fromTo(fresh.slice(0, 12), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.42, ease: "power3.out", stagger: 0.035, clearProps: "opacity,visibility,transform" });
  }, [ids]);

  // A product that leaves the list takes its open details with it
  const closeIfGone = (next: readonly Product[]) => {
    if (openId && !next.slice(0, PAGE).some((p) => p.id === openId)) setOpenId(null);
  };
  const search = (value: string) => {
    setQ(value);
    setLimit(PAGE);
    closeIfGone(searchProducts(menu, { q: value, category: cat }));
    window.clearTimeout(urlTimer.current);
    urlTimer.current = window.setTimeout(() => writeUrl({ q: value }), WAIT);
  };
  const choose = (slug: string) => {
    if (slug === cat) return;
    setLimit(PAGE);
    closeIfGone(searchProducts(menu, { q, category: slug }));
    writeUrl({ category: slug, q });
  };
  const openCard = (id: string) => {
    if (id === openId) return;
    setClosing((c) => (openId ? [...c.filter((x) => x !== openId && x !== id), openId] : c.filter((x) => x !== id)));
    setOpenId(id);
  };
  const closeCard = (id: string) => {
    if (id !== openId) return;
    setClosing((c) => [...c.filter((x) => x !== id), id]);
    setOpenId(null);
  };
  const closed = useCallback((id: string) => setClosing((c) => c.filter((x) => x !== id)), []);

  return (
    <>
      <div className="menu-tools">
        <div className="search">
          <label htmlFor="menu-q">Search the menu</label>
          <div className="search-box">
            <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.75" /><path d="M15.5 15.5 21 21" /></svg>
            <input
              ref={input} id="menu-q" type="search" value={q} maxLength={MAX_QUERY} placeholder="Acai, latte, salmon…"
              autoComplete="off" spellCheck={false} enterKeyHint="search" onChange={(e) => search(e.target.value)}
            />
            {q && (
              <button type="button" className="search-clear" aria-label="Clear search" onClick={() => { search(""); input.current?.focus(); }}>
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9m0-9l-9 9" /></svg>
              </button>
            )}
          </div>
        </div>
        <div className="chips chips-fill" role="group" aria-label="Filter by category">
          {[{ slug: "", name: "All" }, ...menuCategories].map((c) => (
            <button key={c.slug} type="button" aria-pressed={cat === c.slug} style={{ "--fill": colour(c.slug ? colourOf(c.slug) : allColour) } as CSSProperties} onClick={() => choose(c.slug)}>
              {c.name}
            </button>
          ))}
        </div>
        <p className="count" role="status">{found.length} {found.length === 1 ? "item" : "items"}</p>
      </div>
      {found.length ? (
        <div ref={grid} className="cards" data-source={source}>
          {/* Every product is in the page, so all of them can be found without a click; those after
              the first `limit` wait behind Show more (hidden, so their photos are not fetched) */}
          {found.map((p, i) => {
            // The details take the category's colour, or white where the tile already has it
            const tile = `--c-${tileTone(i)}`;
            const own = paletteVar(colourOf(p.categorySlug));
            return (
              <MenuCard
                key={p.id} product={p} tile={`var(${tile})`} tone={own === tile ? "var(--c-white)" : `var(${own})`}
                open={p.id === openId} closing={closing.includes(p.id)} onOpen={openCard} onClose={closeCard} onClosed={closed}
                hidden={i >= limit}
              />
            );
          })}
        </div>
      ) : (
        <div className="none" data-source={source}>
          <p className="display h-md">NO MATCHES FOUND.</p>
          <p>Try another search or explore a different category.</p>
          <div className="none-do">
            {q && <button type="button" className="btn" onClick={() => { search(""); input.current?.focus(); }}>Clear search</button>}
            {cat && <button type="button" className="btn btn-line" onClick={() => choose("")}>All categories</button>}
          </div>
        </div>
      )}
      {found.length > limit && <div className="menu-foot"><button type="button" className="btn" onClick={() => setLimit(limit + PAGE)}>Show more</button></div>}
    </>
  );
}
