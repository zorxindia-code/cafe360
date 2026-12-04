import Link from "next/link";
import { logo } from "@/lib/brand";
import { links } from "@/data/navigation";
import { branches, linkOf, shown, socials } from "@/data/locations";

export default function Footer() {
  const b = branches[0];
  const contact = [b.phone, b.email].flatMap((d) => { const v = shown(d); return v ? [{ v, href: linkOf(d) }] : []; });
  const social = socials.flatMap((s) => { const url = shown(s.url); return url ? [{ label: s.label, url }] : []; });
  return (
    <footer className="footer">
      <div className="footer-top">
        <nav aria-label="Footer"><ul>{[{ label: "Home", href: "/" }, ...links].map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul></nav>
        {contact.length > 0 && <address>{contact.map((c) => (c.href ? <a key={c.v} href={c.href}>{c.v}</a> : <span key={c.v}>{c.v}</span>))}</address>}
        {social.length > 0 && <ul>{social.map((s) => <li key={s.label}><a href={s.url} rel="noopener">{s.label}</a></li>)}</ul>}
        <p>© 2026 CAFE360</p>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- exact brand file, no re-encoding */}
      <img className="footer-logo" src={logo.src} width={logo.width} height={logo.height} alt="CAFE360" loading="lazy" />
    </footer>
  );
}
