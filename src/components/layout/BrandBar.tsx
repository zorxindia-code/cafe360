"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap } from "@/lib/gsap";
import { logo } from "@/lib/brand";
import { links, visit } from "@/data/navigation";
import { setMenu, useMenu } from "@/lib/menu";
import { attachTitle, showTitle } from "@/lib/title";
import { attachNav, resetNav, setNavMenu } from "@/lib/nav";
import { pageTitles } from "@/data/sections";
import { holdScroll } from "./SmoothScroll";
import Zero from "./Zero";

const items = [{ label: "Home", href: "/" }, ...links, visit];

/**
 * The top bar: on the left, the name of the page or home page section in outlined capitals;
 * on the right, the CAFE360 wordmark with the menu button set inside its last zero.
 * On the home page the landing logo itself travels into this bar as the visitor scrolls
 * (see HeroDock); the bar only takes over once that logo sits exactly where the bar's logo is.
 * Scrolling down folds the bar into that zero, scrolling up opens it again (lib/nav).
 */
export default function BrandBar() {
  const path = usePathname();
  const home = path === "/";
  const open = useMenu();
  const bar = useRef<HTMLElement>(null);
  const panel = useRef<HTMLElement>(null);
  const title = useRef<HTMLDivElement>(null);

  // Other pages show their own name, already in the server's HTML; the home page follows its
  // sections (HeroDock). After the first render the title text is only ever set by lib/title.
  const [first] = useState(() => (home ? "" : (pageTitles[path] ?? "")));
  useLayoutEffect(() => attachTitle(title.current!), []);
  useLayoutEffect(() => { if (!home) showTitle(pageTitles[path] ?? "", 0); }, [home, path]);
  useEffect(() => attachNav(bar.current!), []);
  useEffect(() => resetNav(), [path]);

  // Away from the home page the bar is simply there. On the home page HeroDock brings it in.
  useEffect(() => {
    if (home) return;
    const b = bar.current!;
    b.setAttribute("data-dock", "");
    b.inert = false;
  }, [home]);

  // The menu
  useEffect(() => {
    const b = bar.current!;
    const p = panel.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rows = p.querySelectorAll("li > a");
    b.toggleAttribute("data-open", open);
    setNavMenu(open);
    const docked = b.hasAttribute("data-dock");
    b.inert = !open && !docked;
    if (!open) {
      if (p.style.visibility !== "visible") return;
      const back = p.contains(document.activeElement);
      gsap.to(p, { clipPath: "inset(0% 0% 100% 0%)", duration: reduced ? 0 : 0.35, ease: "power3.in", onComplete: () => { gsap.set(p, { visibility: "hidden" }); } });
      document.documentElement.removeAttribute("data-menu");
      document.querySelectorAll<HTMLElement>("[data-menu-inert]").forEach((el) => { el.inert = false; el.removeAttribute("data-menu-inert"); });
      holdScroll(false);
      if (back || document.activeElement === document.body) (docked ? b.querySelector<HTMLElement>(".brand-menu") : document.querySelector<HTMLElement>(".hero .nav-toggle"))?.focus({ preventScroll: true });
      return;
    }
    document.documentElement.setAttribute("data-menu", "");
    holdScroll(true);
    // Everything but the bar and the menu stays out of reach while it is open
    for (const el of document.body.children) {
      if (el === b || el === p || !(el instanceof HTMLElement) || el.inert) continue;
      el.inert = true; el.setAttribute("data-menu-inert", "");
    }
    gsap.killTweensOf([p, rows]);
    gsap.set(p, { visibility: "visible" });
    if (reduced) gsap.set(p, { clipPath: "inset(0% 0% 0% 0%)" });
    else {
      gsap.fromTo(p, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: "power3.inOut" });
      gsap.fromTo(rows, { yPercent: 105 }, { yPercent: 0, duration: 0.6, ease: "power3.out", stagger: 0.045, delay: 0.18 });
    }
    (rows[0] as HTMLElement | undefined)?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); setMenu(false); return; }
      if (e.key !== "Tab") return;
      const stops = [b.querySelector<HTMLElement>(".brand-logo")!, b.querySelector<HTMLElement>(".brand-menu")!, ...(rows as NodeListOf<HTMLElement>)];
      const i = stops.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? stops.length - 1 : i - 1) : (i === stops.length - 1 ? 0 : i + 1);
      e.preventDefault();
      stops[next].focus();
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open]);

  useEffect(() => () => setMenu(false), [path]);

  return (
    <>
      <header ref={bar} className="brand" data-dock={home ? undefined : ""} data-home={home ? "" : undefined}>
        <div className="brand-back" aria-hidden>{home && <><div className="brand-floor" /><div className="brand-tint" /></>}</div>
        <div ref={title} className="brand-title" aria-hidden>
          <div className="brand-title-reveal"><span className="brand-title-text">{first}</span><span className="brand-title-text" /></div>
        </div>
        <div className="brand-mark">
          {/* The same file twice: CAFE36 (which folds away) and the last zero (which always stays) */}
          {/* eslint-disable @next/next/no-img-element -- exact brand file, no re-encoding */}
          <Link className="brand-logo" href="/" aria-label="CAFE360 home" onClick={() => setMenu(false)}>
            <span className="brand-word"><img src={logo.src} width={logo.width} height={logo.height} alt="" draggable={false} /></span>
          </Link>
          <span className="brand-zero" aria-hidden><img src={logo.src} width={logo.width} height={logo.height} alt="" draggable={false} /></span>
          {/* eslint-enable @next/next/no-img-element */}
          <Zero as="button" className="brand-menu" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="site-menu" onClick={() => setMenu(!open)} />
        </div>
      </header>
      <nav ref={panel} id="site-menu" className="menu-panel" aria-label="Site menu" data-lenis-prevent onClick={(e) => { if (e.target === e.currentTarget) setMenu(false); }}>
        <ul>
          {items.map((l) => (
            <li key={l.label}><Link href={l.href} aria-current={path === l.href && l.label !== visit.label ? "page" : undefined} onClick={() => setMenu(false)}>{l.label}</Link></li>
          ))}
        </ul>
      </nav>
    </>
  );
}
