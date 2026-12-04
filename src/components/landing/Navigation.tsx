"use client";
import Link from "next/link";
import { links, visit } from "@/data/navigation";
import { setMenu, useMenu } from "@/lib/menu";

/** The landing screen's own links. They fade away as the logo becomes the top bar. */
export default function Navigation() {
  const open = useMenu();
  return (
    <nav className="nav" aria-label="Main" data-no-drag>
      <div className="nav-links">{links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}</div>
      <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="site-menu" onClick={() => setMenu(true)}>Explore</button>
      <Link className="nav-cta" href={visit.href}>{visit.label}</Link>
    </nav>
  );
}
