import Link from "next/link";
import { logo } from "@/lib/brand";
import { menuItems } from "@/data/navigation";
import { linkOf, shown } from "@/data/locations";
import { business } from "@/lib/seo/settings";
import HomeLink from "./HomeLink";

export default async function Footer() {
  const { branch: b, socials: social } = await business();
  const contact = [b.phone, b.email].flatMap((d) => { const v = shown(d); return v ? [{ v, href: linkOf(d) }] : []; });
  return (
    <footer className="footer">
      <div className="footer-top">
        <nav aria-label="Footer"><ul>{menuItems.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul></nav>
        {contact.length > 0 && <address>{contact.map((c) => (c.href ? <a key={c.v} href={c.href}>{c.v}</a> : <span key={c.v}>{c.v}</span>))}</address>}
        {social.length > 0 && <ul>{social.map((s) => <li key={s.label}><a href={s.url} rel="noopener">{s.label}</a></li>)}</ul>}
        <p>© 2026 CAFE360</p>
      </div>
      <HomeLink className="footer-home" aria-label="CAFE360 home">
        {/* eslint-disable-next-line @next/next/no-img-element -- exact brand file, no re-encoding */}
        <img className="footer-logo" src={logo.src} width={logo.width} height={logo.height} alt="" loading="lazy" draggable={false} />
      </HomeLink>
    </footer>
  );
}
