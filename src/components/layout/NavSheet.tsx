"use client";
import { useLayoutEffect, type RefObject } from "react";
import Link from "next/link";
import { links, visit } from "@/data/navigation";

export default function NavSheet({ sheet }: { sheet: RefObject<HTMLDialogElement | null> }) {
  useLayoutEffect(() => { const d = sheet.current; return () => d?.close(); }, [sheet]);
  const close = () => sheet.current?.close();
  return (
    <dialog ref={sheet} className="menu-sheet" aria-label="Navigation" data-no-drag data-lenis-prevent>
      <div className="menu-sheet-top"><button type="button" onClick={close}>Close</button></div>
      <ul>
        {[{ label: "Home", href: "/" }, ...links, visit].map((l) => (
          <li key={l.label}><Link href={l.href} onClick={close}>{l.label}</Link></li>
        ))}
      </ul>
    </dialog>
  );
}
