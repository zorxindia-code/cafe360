"use client";
import { useRef } from "react";
import Link from "next/link";
import NavSheet from "@/components/layout/NavSheet";
import { links, visit } from "@/data/navigation";

export default function Navigation() {
  const sheet = useRef<HTMLDialogElement>(null);
  return (
    <>
      <nav className="nav" aria-label="Main" data-no-drag>
        <div className="nav-links">{links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}</div>
        <button type="button" className="nav-toggle" aria-haspopup="dialog" onClick={() => sheet.current?.showModal()}>Explore</button>
        <Link className="nav-cta" href={visit.href}>{visit.label}</Link>
      </nav>
      <NavSheet sheet={sheet} />
    </>
  );
}
