"use client";
import { Fragment, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useSearchParams } from "next/navigation";
import { gsap } from "@/lib/gsap";
import { appReady } from "@/lib/reveal";
import { paletteVar, type PaletteName } from "@/lib/palette";
import { MAX_QUERY, normalizeQuery, searchProducts } from "@/lib/menu-search";
import type { PublicProduct } from "@/lib/catalogue";
import { allColour, colourOf } from "@/data/category-colours";
import { menu, menuCategories } from "@/data/menu";
import type { Product } from "@/data/products";
import { scrollToY } from "@/components/layout/SmoothScroll";
import { useMenuLanguage } from "@/lib/i18n/menu-language";
import { translatedText } from "@/lib/i18n/menu-search-text";
import { order, useOrder } from "@/lib/order/store";
import MenuCard from "./MenuCard";
import CartDrawer from "./CartDrawer";
import ItemDialog, { type ItemTarget } from "./ItemDialog";
import ProductDialog, { type MoreTarget } from "./ProductDialog";
import LanguageDialog from "./LanguageDialog";
import { useEdges } from "./useEdges";

const WAIT = 300; // ms after the last keystroke before the server is asked
const known = new Map(menu.map((p) => [p.id, p]));
const colour = (name: PaletteName) => `var(${paletteVar(name)})`;
const subIds = new Set(menuCategories.flatMap((c) => c.subcategories.map((s) => s.id)));
const catOfSub = new Map(menuCategories.flatMap((c) => c.subcategories.map((s) => [s.id, c.slug] as const)));
const STEP = 16; // px of steady scrolling one way before the bar turns: the site's own bar uses the same (lib/nav.ts)

type FromUrl = { cat: string; q: string; section: string; ready: boolean };

/**
 * The menu as the address asks for it (?category=…&q=…&section=…).
 *
 * The list itself is rendered on the server for the plain address and hydrated in place; only the
 * small reader of the address waits for the browser. (Reading the address around the whole list
 * would make React throw the server's cards away and build them again on every visit.) A category
 * or a search in the address is applied right after hydration; the loader waits for it.
 */
export default function MenuFromUrl({ heading, sub }: { heading: string; sub: string }) {
  const [url, setUrl] = useState<FromUrl>({ cat: "", q: "", section: "", ready: false });
  useEffect(() => { if (url.ready) appReady(); }, [url.ready]);
  return (
    <>
      <Suspense fallback={null}><UrlReader onChange={setUrl} /></Suspense>
      <MenuBrowser url={url} heading={heading} sub={sub} />
    </>
  );
}

function UrlReader({ onChange }: { onChange: (f: (u: FromUrl) => FromUrl) => void }) {
  const params = useSearchParams();
  const slug = params.get("category") ?? "";
  const cat = menuCategories.some((c) => c.slug === slug) ? slug : "";
  const q = params.get("q") ?? "";
  const s = params.get("section") ?? "";
  const section = subIds.has(s) ? s : "";
  // The search box owns the query after the first read; the address only follows it
  useLayoutEffect(() => onChange((u) => {
    const next = { cat, q: u.ready ? u.q : q, section, ready: true };
    return u.ready && u.cat === next.cat && u.q === next.q && u.section === next.section ? u : next;
  }), [cat, q, section, onChange]);
  return null;
}

/**
 * The address follows the category, the search and the section, so a refresh or a shared link shows
 * the same. A new category is a new history entry (Back returns to the one before); typing and
 * moving between sections only update the current entry.
 */
const writeUrl = (change: { category?: string; q?: string; section?: string }, push = false) => {
  const sp = new URLSearchParams(window.location.search);
  for (const [k, v] of Object.entries(change)) {
    const tidy = (v ?? "").trim().replace(/\s+/g, " ");
    if (tidy) sp.set(k, tidy); else sp.delete(k);
  }
  const qs = sp.toString();
  const next = qs ? `/menu?${qs}` : "/menu";
  if (next === window.location.pathname + window.location.search) return;
  if (push) window.history.pushState(null, "", next); else window.history.replaceState(null, "", next);
};

/** The bar's bottom edge where it stands, leaving out the slide that tucks it away while scrolling down */
const barBottom = (bar: HTMLElement | null) => {
  if (!bar) return 0;
  const shift = new DOMMatrixReadOnly(getComputedStyle(bar).transform).m42;
  return bar.getBoundingClientRect().bottom - shift;
};

/** Where the page must stop for el to start just below the menu's bar (and the site's bar, if it will be open) */
function stopFor(el: HTMLElement, bar: HTMLElement | null) {
  const top = el.getBoundingClientRect().top + window.scrollY;
  let y = top - (bar?.offsetHeight ?? 0) - 12;
  // Going up (or to the very top) unfolds the site's bar above the menu's
  const brand = document.querySelector<HTMLElement>(".brand")?.offsetHeight ?? 0;
  if (y < window.scrollY || y < brand) y -= brand;
  return Math.max(0, Math.round(y));
}

/**
 * The menu: search, categories, sections and products, with ordering.
 *
 * Search answers twice. While the visitor types, the products already on the page are filtered at
 * once (lib/menu-search.ts), in English and in the chosen language. A moment after they stop, the
 * same search goes to the server (GET /api/products/search, same rules); its answer replaces the list
 * only if it is still the answer to what is in the box, and only if it differs. Each new keystroke
 * cancels the request before it. If the server cannot be reached, the instant results simply stay.
 */
export function MenuBrowser({ url, heading, sub }: { url: FromUrl; heading: string; sub: string }) {
  const { cat } = url;
  const { t, code, dict, meta } = useMenuLanguage();
  const [q, setQ] = useState(url.q);
  // A search in the address arrives just after hydration
  const [asked, setAsked] = useState(url.q);
  if (asked !== url.q) { setAsked(url.q); if (url.q) setQ(url.q); }
  const [server, setServer] = useState<{ key: string; list: Product[] } | null>(null);
  const [failed, setFailed] = useState("");
  const [active, setActive] = useState("");
  // The section last chosen in the bar, and when: at the very end of the page it stays marked
  const picked = useRef<{ id: string; at: number } | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [item, setItem] = useState<ItemTarget | null>(null);
  const [more, setMore] = useState<MoreTarget | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const subnav = useRef<HTMLUListElement>(null);
  const cats = useRef<HTMLDivElement>(null);
  const urlTimer = useRef(0);
  // The bar stays out while the page glides to a choice made in it: until it arrives, or this time at the latest
  const held = useRef<{ until: number; to: number | null }>({ until: 0, to: null });
  const dialogs = useRef(false);
  const lines = useOrder();

  const extra = code === "en" ? undefined : translatedText(dict);
  const query = normalizeQuery(q);
  const key = `${cat}|${query}|${code}`;
  const local = useMemo(() => searchProducts(menu, { q: query, category: cat }, extra), [query, cat, extra]);
  const confirmed = query && server?.key === key ? server.list : null;
  const found = confirmed ?? local;
  const source = !query ? "local" : confirmed ? "server" : failed === key ? "fallback" : "local";

  // Sections: each subcategory with something to show, in the menu's order
  const groups = useMemo(() => {
    const by = new Map<string, Product[]>();
    for (const p of found) {
      const l = by.get(p.subcategoryId);
      if (l) l.push(p); else by.set(p.subcategoryId, [p]);
    }
    return (cat ? menuCategories.filter((c) => c.slug === cat) : menuCategories).flatMap((c) =>
      c.subcategories.filter((s) => by.has(s.id)).map((s, i) => ({ cat: c, sub: s, first: i === 0, n: String(i + 1).padStart(2, "0"), products: by.get(s.id)! })));
  }, [found, cat]);

  // How many of each product the order holds: the standard one (the card's stepper), and in all
  const counts = useMemo(() => {
    const plain = new Map<string, number>(), all = new Map<string, number>();
    let total = 0;
    for (const l of lines) {
      all.set(l.id, (all.get(l.id) ?? 0) + l.qty);
      if (!l.options && !l.note) plain.set(l.id, l.qty);
      total += l.qty;
    }
    return { plain, all, total };
  }, [lines]);

  // The server's check, a moment after typing stops; a newer search cancels it
  useEffect(() => {
    if (!query) return; // nothing typed: the category's own list is already exact
    const ask = new AbortController();
    const timer = window.setTimeout(() => {
      const sp = new URLSearchParams({ q: query });
      if (cat) sp.set("category", cat);
      if (code !== "en") sp.set("lang", code);
      fetch(`/api/products/search?${sp}`, { signal: ask.signal, headers: { accept: "application/json" } })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`search answered ${r.status}`))))
        .then((data: { products?: PublicProduct[] }) => {
          if (!Array.isArray(data.products)) throw new Error("search answered without products");
          // Each product once, as the very objects already on the page: when the server agrees with
          // the instant results, the cards stay exactly as they are
          const unique = [...new Map(data.products.map((x) => [x.id, x])).values()];
          const next = unique.map((x) => known.get(x.id)).filter((p): p is Product => !!p);
          setServer({ key: `${cat}|${query}|${code}`, list: next });
        })
        .catch(() => { if (!ask.signal.aborted) setFailed(`${cat}|${query}|${code}`); });
    }, WAIT);
    return () => { window.clearTimeout(timer); ask.abort(); };
  }, [cat, query, code]);

  useEffect(() => () => window.clearTimeout(urlTimer.current), []);

  // Out with the bar, and kept out while the page moves for something chosen in it
  const holdBar = useCallback((ms: number, to: number | null = null) => {
    held.current = { until: performance.now() + ms, to };
    bar.current?.removeAttribute("data-hide");
  }, []);

  const glide = useCallback((el: HTMLElement, instant = false) => {
    const y = stopFor(el, bar.current);
    const d = Math.abs(y - window.scrollY);
    if (d < 2) return;
    const s = instant ? 0.01 : Math.min(1.1, 0.45 + d / 5000);
    // Released on arrival; the time limit only covers a glide that never gets there
    holdBar(s * 1000 + 1500, Math.min(y, document.documentElement.scrollHeight - window.innerHeight));
    scrollToY(y, s);
  }, [holdBar]);

  // A category (chosen, or reached with Back and Forward, or in the address on arrival) is shown
  // from its start, just below the bar; a section in the address, from that section
  const shownCat = useRef<string | null>(null);
  useEffect(() => {
    if (!url.ready) return;
    const first = shownCat.current === null;
    if (!first && shownCat.current === cat) return;
    shownCat.current = cat;
    const section = url.section;
    if (first && !cat && !section) return;
    const id = requestAnimationFrame(() => {
      const el = (section && document.getElementById(`s-${section}`)) || list.current;
      if (el) glide(el, first);
    });
    return () => cancelAnimationFrame(id);
  }, [url.ready, cat, url.section, glide]);

  // Which section is under the bar: its name is marked in the bar, and kept in view there
  useEffect(() => {
    let raf = 0;
    const spy = () => {
      raf = 0;
      // Measured from where the bar stands when shown, so the mark does not move when it comes back
      const line = barBottom(bar.current) + 24;
      let cur = "";
      const secs = [...(list.current?.querySelectorAll<HTMLElement>(".menu-sec") ?? [])];
      for (const s of secs) {
        if (s.getBoundingClientRect().top <= line) cur = s.dataset.sub ?? ""; else break;
      }
      // At the very end the last sections cannot reach the bar: the last one on screen is the current one
      // (unless the visitor has just chosen another section that is on screen)
      if (window.scrollY > 0 && window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 2) {
        const last = secs.findLast((s) => s.getBoundingClientRect().top < window.innerHeight - 80);
        const chosen = picked.current && secs.find((s) => s.dataset.sub === picked.current?.id);
        const onScreen = chosen && chosen.getBoundingClientRect().top < window.innerHeight - 80 && chosen.getBoundingClientRect().bottom > line;
        if (onScreen) cur = picked.current!.id;
        else if (last) cur = last.dataset.sub ?? cur;
      } else if (picked.current) {
        // Kept while the bar's glide runs (at most 1.1 s), dropped once the visitor scrolls away from the end
        if (picked.current.at < 0) picked.current.at = performance.now();
        else if (performance.now() - picked.current.at > 1500) picked.current = null;
      }
      setActive(cur);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(spy); };
    spy();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    // The bar also moves without the page scrolling (the site's bar folding or opening above it, or
    // it coming back): measure again once it has settled
    const el = bar.current;
    el?.addEventListener("transitionend", on);
    const brand = document.querySelector<HTMLElement>(".brand");
    const mo = new MutationObserver(on);
    if (brand) mo.observe(brand, { attributes: true, attributeFilter: ["data-nav"] });
    return () => {
      cancelAnimationFrame(raf); mo.disconnect();
      window.removeEventListener("scroll", on); window.removeEventListener("resize", on);
      el?.removeEventListener("transitionend", on);
    };
  }, [groups]);
  useEffect(() => {
    const nav = subnav.current;
    const tab = active ? nav?.querySelector<HTMLElement>(`[data-sub="${active}"]`) : nav?.querySelector<HTMLElement>("[data-sub]");
    if (!nav || !tab) return;
    const n = nav.getBoundingClientRect(), b = tab.getBoundingClientRect();
    const by = b.left + b.width / 2 - (n.left + n.width / 2);
    if (Math.abs(by) > 4) nav.scrollBy({ left: by, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [active]);

  // Which category the visitor is in: the one chosen, or with All, the one of the section on screen.
  // It is marked in the bar, and the bar's rows keep it and the section in view, tucked away or not.
  const curCat = cat || catOfSub.get(active) || "";
  useEffect(() => {
    const row = cats.current;
    if (!row) return;
    const keep = (smooth: boolean) => {
      const chip = row.querySelector<HTMLElement>(`[data-slug="${curCat}"]`);
      if (!chip) return;
      const n = row.getBoundingClientRect(), b = chip.getBoundingClientRect();
      if (b.left >= n.left + 24 && b.right <= n.right - 24) return;
      const by = b.left + b.width / 2 - (n.left + n.width / 2);
      row.scrollBy({ left: by, behavior: smooth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" });
    };
    keep(true);
    // The row narrows and widens as the bar tucks away and returns: keep the category in view then too
    let w = row.clientWidth;
    const ro = new ResizeObserver(() => { if (row.clientWidth !== w) { w = row.clientWidth; keep(false); } });
    ro.observe(row);
    return () => ro.disconnect();
  }, [curCat, code]);

  /*
   * Scrolling down through the products tucks the bar away upward, all but the cart, which stays
   * where it was beside the site's zero; scrolling up brings the whole bar back, as it was. It
   * turns after STEP px of steady movement, like the site's bar, and stays as it is when the page
   * stops. It never goes while the page glides to something chosen in it, while the search box or
   * the keyboard is in it, or while a dialog is open; nor before the products reach the top, so it
   * never leaves a gap. It slides (a transform): nothing below it moves.
   */
  useEffect(() => { dialogs.current = cartOpen || langOpen || !!item || !!more; });
  useEffect(() => {
    const el = bar.current, lst = list.current;
    if (!el || !lst) return;
    // The cart and the language button, stacked beside the zero while the bar is away, share one width:
    // the wider one's own (its content, not its stretched box, so it can shrink again)
    const tools = [...el.querySelectorAll<HTMLElement>(".mb-tools > button")];
    const own = (b: HTMLElement) => {
      const cs = getComputedStyle(b), kids = [...b.children].map((c) => c.getBoundingClientRect().width).filter((w) => w > 0);
      return kids.reduce((a, w) => a + w, 0) + (kids.length - 1) * (parseFloat(cs.columnGap) || 0)
        + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
    };
    const size = () => {
      el.style.setProperty("--mb-h", `${el.offsetHeight}px`);
      el.style.setProperty("--tool-w", `${Math.ceil(Math.max(...tools.map(own)))}px`);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    for (const b of tools) for (const c of b.children) ro.observe(c);
    let last = window.scrollY, acc = 0, raf = 0;
    const hide = (h: boolean) => el.toggleAttribute("data-hide", h);
    const tick = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.max(0, Math.min(window.scrollY, max)); // not the rubber band at either end
      const d = y - last;
      last = y;
      const h = held.current;
      if (performance.now() < h.until) {
        if (h.to === null || Math.abs(y - h.to) > 2) { acc = 0; hide(false); return; }
        h.until = 0; // arrived: from here the visitor's own scrolling counts
        return;
      }
      if (dialogs.current) { acc = 0; return; }
      const typing = document.activeElement === input.current || !!el.querySelector(":focus-visible:not(.mb-cart, .mb-lang)");
      if (typing || lst.getBoundingClientRect().top > 0) { acc = 0; hide(false); return; }
      if (!d) return;
      if (Math.sign(d) !== Math.sign(acc)) acc = 0;
      acc += d;
      if (acc >= STEP) hide(true);
      else if (acc <= -STEP) hide(false);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    window.addEventListener("scroll", on, { passive: true });
    el.addEventListener("focusin", on);
    el.addEventListener("focusout", on);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      window.removeEventListener("scroll", on);
      el.removeEventListener("focusin", on);
      el.removeEventListener("focusout", on);
      el.removeAttribute("data-hide");
    };
  }, []);

  // Products that join the list (another search, another category) rise in gently
  const ids = found.map((p) => p.id).join(" ");
  const shownBefore = useRef<string | null>(null);
  useLayoutEffect(() => {
    const before = shownBefore.current;
    shownBefore.current = ids;
    const el = list.current;
    if (before === null || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const had = new Set(before.split(" "));
    const fresh = [...el.querySelectorAll<HTMLElement>(".mc")].filter((c) => !had.has(c.dataset.id ?? ""));
    if (fresh.length) gsap.fromTo(fresh.slice(0, 12), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.42, ease: "power3.out", stagger: 0.035, clearProps: "opacity,visibility,transform" });
  }, [ids]);

  const search = (value: string) => {
    setQ(value);
    window.clearTimeout(urlTimer.current);
    urlTimer.current = window.setTimeout(() => writeUrl({ q: value, section: "" }), WAIT);
    // Typing further down the page brings the results' start back under the bar
    requestAnimationFrame(() => {
      const el = list.current;
      if (el && el.getBoundingClientRect().top < (bar.current?.getBoundingClientRect().bottom ?? 0)) glide(el, true);
    });
  };
  const choose = (slug: string) => {
    holdBar(900); // the glide to the category starts after it renders
    // Done typing: let go of the search box (touch screens leave it focused), so browsing can tuck the bar away again
    if (document.activeElement === input.current) input.current?.blur();
    if (slug === cat) { if (list.current) glide(list.current); return; }
    writeUrl({ category: slug, q, section: "" }, true);
  };
  const goSection = (id: string) => {
    const el = document.getElementById(`s-${id}`);
    if (!el) return;
    picked.current = { id, at: -1 };
    setActive(id);
    glide(el);
    writeUrl({ section: id });
    el.querySelector<HTMLElement>(".menu-sec-h")?.focus({ preventScroll: true });
  };

  const setPlain = useCallback((p: Product, n: number) => order.setPlain(p.id, n), []);
  const customise = useCallback((p: Product) => setItem({ product: p }), []);
  const closeItem = useCallback(() => setItem(null), []);
  const openMore = useCallback((p: Product, tile: string) => setMore({ product: p, tile }), []);
  const closeMore = useCallback(() => setMore(null), []);
  // Add to Order in the dialog: one more of the standard product, exactly as the card's Add does
  const plainRef = useRef(counts.plain);
  useEffect(() => { plainRef.current = counts.plain; });
  const addOne = useCallback((p: Product) => order.setPlain(p.id, (plainRef.current.get(p.id) ?? 0) + 1), []);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const closeLang = useCallback(() => setLangOpen(false), []);

  // The bar's sections: those of the category in view only, numbered as in the list
  const navCat = curCat || groups[0]?.cat.slug || "";
  const navSubs = groups.filter((g) => g.cat.slug === navCat);
  useEdges(cats, [code]);
  useEdges(subnav, [code, groups, navCat]);
  // The category row's arrows, shown only while it has more to that side
  const nudge = (k: 1 | -1) => {
    const r = cats.current;
    if (!r) return;
    const rtl = getComputedStyle(r).direction === "rtl";
    r.scrollBy({ left: k * (rtl ? -1 : 1) * r.clientWidth * 0.7, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  const short = code === "zh-CN" ? "中文" : code.split("-")[0].toUpperCase();
  return (
    <div className="menu-app" lang={code} dir={meta.dir}>
      <h1 className="display h-xl">{code === "en" ? heading : t.ui("pageHeading")}</h1>
      <p className="lead">{code === "en" ? sub : t.ui("pageSub")}</p>

      <div ref={bar} className="menu-bar">
        <div className="mb-search search">
          <label htmlFor="menu-q" className="sr-only">{t.ui("searchLabel")}</label>
          <div className="search-box">
            <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.75" /><path d="M15.5 15.5 21 21" /></svg>
            <input
              ref={input} id="menu-q" type="search" value={q} maxLength={MAX_QUERY} placeholder={t.ui("searchPlaceholder")}
              autoComplete="off" spellCheck={false} enterKeyHint="search" onChange={(e) => search(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) e.currentTarget.blur(); }}
            />
            {q && (
              <button type="button" className="search-clear" aria-label={t.ui("clearSearch")} onClick={() => { search(""); input.current?.focus(); }}>
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9m0-9l-9 9" /></svg>
              </button>
            )}
          </div>
        </div>
        <div className="mb-catbox">
        <button type="button" className="mb-arrow mb-arrow-prev" tabIndex={-1} aria-label={t.ui("categoryPrevAria")} onClick={() => nudge(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6" /></svg></button>
        <div ref={cats} className="mb-cats chips chips-fill" role="group" aria-label={t.ui("categoriesAriaLabel")}>
          {[{ slug: "", name: t.ui("categoriesAll") }, ...menuCategories.map((c) => ({ slug: c.slug, name: t.category(c.slug, c.name) }))].map((c) => (
            <button key={c.slug} type="button" data-slug={c.slug} aria-pressed={cat === c.slug} aria-current={!cat && c.slug && c.slug === curCat ? "true" : undefined} style={{ "--fill": colour(c.slug ? colourOf(c.slug) : allColour) } as CSSProperties} onClick={() => choose(c.slug)}>
              {c.name}
            </button>
          ))}
        </div>
        <button type="button" className="mb-arrow mb-arrow-next" tabIndex={-1} aria-label={t.ui("categoryNextAria")} onClick={() => nudge(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6" /></svg></button>
        </div>
        <div className="mb-tools">
          <button type="button" className="mb-lang" aria-haspopup="dialog" aria-label={`${short} — ${t.ui("languageButtonAria")}: ${meta.nativeName}`} onClick={() => setLangOpen(true)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.5 3.9 5.5 3.9 9s-1.3 6.5-3.9 9c-2.6-2.5-3.9-5.5-3.9-9S9.4 5.5 12 3Z" /></svg>
            <span>{short}</span>
            <svg className="mb-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5" /></svg>
          </button>
          <button type="button" className="mb-cart" aria-haspopup="dialog" aria-label={`${t.ui("cart")} ${counts.total} — ${t.ui("cartButtonAria", { n: counts.total })}`} onClick={() => setCartOpen(true)} data-count={counts.total}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14l-1.2 13H6.2L5 7Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></svg>
            <span className="mb-cart-l">{t.ui("cart")}</span>{" "}
            <span className="mb-cart-n num" aria-hidden="true">{counts.total}</span>
          </button>
        </div>
        <nav className="mb-subs" aria-label={t.ui("sectionsAria")}>
          <ul ref={subnav}>
            {navSubs.map((g) => (
              <li key={g.sub.id}>
                <button type="button" data-sub={g.sub.id} aria-current={active === g.sub.id ? "true" : undefined} onClick={() => goSection(g.sub.id)}>
                  <span className="sub-n num" aria-hidden="true">{g.n}</span>{t.subcategory(g.sub.id, g.sub.name)}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div ref={list} className="menu-list" data-source={source}>
        <p className="count sr-only" role="status">{t.count(found.length)}</p>
        {groups.length ? groups.map((g) => {
          const subName = t.subcategory(g.sub.id, g.sub.name);
          const catName = t.category(g.cat.slug, g.cat.name);
          const own = g.first ? groups.filter((x) => x.cat.slug === g.cat.slug) : [];
          return (
            <Fragment key={g.sub.id}>
            {/* Each category opens with its own header: number, name, its line, and its sections */}
            {g.first && (
              <header className="menu-cat" data-cat={g.cat.slug}>
                <div className="menu-cat-top">
                  <div>
                    <p className="menu-cat-n"><span className="num">{String(menuCategories.indexOf(g.cat) + 1).padStart(2, "0")}</span> · {t.ui("menuLabel")}</p>
                    <h2 className="menu-cat-h">{catName}</h2>
                  </div>
                  {t.tagline(g.cat.slug) && <p className="menu-cat-tag">{t.tagline(g.cat.slug)}</p>}
                </div>
                {own.length > 1 && (
                  <nav className="menu-cat-subs" aria-label={catName}>
                    <ul>
                      {own.map((x) => (
                        <li key={x.sub.id}>
                          <button type="button" aria-current={active === x.sub.id ? "true" : undefined} onClick={() => goSection(x.sub.id)}>
                            <span className="sub-n num" aria-hidden="true">{x.n}</span>{t.subcategory(x.sub.id, x.sub.name)}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </nav>
                )}
              </header>
            )}
            <section id={`s-${g.sub.id}`} data-sub={g.sub.id} className="menu-sec" aria-labelledby={`h-${g.sub.id}`}>
              <h3 id={`h-${g.sub.id}`} className="menu-sec-h" tabIndex={-1}>
                <span className="sec-n num" aria-hidden="true">{g.n}</span><span className="sec-name">{subName}</span>
              </h3>
              <div className="cards">
                {g.products.map((p) => {
                  // One warm tile for every photo, here and in the details
                  return (
                    <MenuCard
                      key={p.id} product={p} t={t} tile="var(--menu-tile)"
                      qty={counts.plain.get(p.id) ?? 0} inOrder={counts.all.get(p.id) ?? 0} onQty={setPlain} onCustomise={customise} onMore={openMore}
                    />
                  );
                })}
              </div>
            </section>
            </Fragment>
          );
        }) : (
          <div className="none">
            <p className="display h-md">{t.ui("noMatches")}</p>
            <p>{t.ui("noMatchesHelp")}</p>
            <div className="none-do">
              {q && <button type="button" className="btn" onClick={() => { search(""); input.current?.focus(); }}>{t.ui("clearSearch")}</button>}
              {cat && <button type="button" className="btn btn-line" onClick={() => choose("")}>{t.ui("allCategories")}</button>}
            </div>
          </div>
        )}
      </div>

      <ItemDialog target={item} onClose={closeItem} />
      <ProductDialog target={more} onClose={closeMore} onCustomise={customise} onAdd={addOne} />
      <CartDrawer open={cartOpen} onClose={closeCart} onEdit={setItem} />
      <LanguageDialog open={langOpen} onClose={closeLang} />
    </div>
  );
}
