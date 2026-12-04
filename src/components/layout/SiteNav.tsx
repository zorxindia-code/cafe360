"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import NavSheet from "./NavSheet";
import { links, visit } from "@/data/navigation";

/** Fixed bar. On the home page it appears once the landing screen has scrolled away. */
export default function SiteNav() {
  const path = usePathname();
  const home = path === "/";
  const sheet = useRef<HTMLDialogElement>(null);
  const [past, setPast] = useState(false);
  useEffect(() => {
    if (!home) return;
    const hero = document.querySelector(".hero");
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setPast(!e.isIntersecting));
    io.observe(hero);
    return () => io.disconnect();
  }, [home]);
  const on = !home || past;
  return (
    <>
      <nav className={`bar${on ? " is-on" : ""}`} aria-label="Site" inert={!on}>
        <div className="bar-links">
          <Link href="/" aria-current={home ? "page" : undefined}>Home</Link>
          {links.map((l) => <Link key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined}>{l.label}</Link>)}
        </div>
        <button type="button" className="bar-toggle" aria-haspopup="dialog" onClick={() => sheet.current?.showModal()}>Explore</button>
        <Link className="btn btn-sm" href={visit.href}>{visit.label}</Link>
      </nav>
      <NavSheet sheet={sheet} />
    </>
  );
}
