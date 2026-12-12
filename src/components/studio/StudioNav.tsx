"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { atLeast, type Role } from "@/lib/journal/roles";

const ITEMS: { href: string; label: string; min: Role }[] = [
  { href: "/studio", label: "Overview", min: "editor" },
  { href: "/studio/articles", label: "Journal", min: "editor" },
  { href: "/studio/media", label: "Media library", min: "editor" },
  { href: "/studio/keywords", label: "Keywords", min: "editor" },
  { href: "/studio/pages", label: "Page SEO", min: "editor" },
  { href: "/studio/local", label: "Local SEO", min: "editor" },
  { href: "/studio/technical", label: "Technical SEO", min: "editor" },
  { href: "/studio/analytics", label: "Analytics", min: "editor" },
  { href: "/studio/activity", label: "Activity log", min: "admin" },
];

/** The studio's sections. Items a role cannot use are hidden; the server refuses them anyway. */
export default function StudioNav({ role }: { role: Role }) {
  const path = usePathname();
  const active = (href: string) => (href === "/studio" ? path === "/studio" : path === href || path.startsWith(`${href}/`));
  return (
    <nav className="sd-nav" aria-label="Studio">
      <ul>
        {ITEMS.filter((i) => atLeast(role, i.min)).map((i) => (
          <li key={i.href}><Link href={i.href} aria-current={active(i.href) ? "page" : undefined}>{i.label}</Link></li>
        ))}
      </ul>
    </nav>
  );
}
