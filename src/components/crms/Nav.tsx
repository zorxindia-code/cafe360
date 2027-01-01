"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Nav({ links }: { links: [string, string][] }) {
  const path = usePathname();
  return (
    <ul className="cr-nav">
      {links.map(([href, label]) => (
        <li key={href}><Link href={href} aria-current={path === href || path.startsWith(`${href}/`) ? "page" : undefined}>{label}</Link></li>
      ))}
    </ul>
  );
}
