import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import StudioNav from "@/components/studio/StudioNav";
import { currentUser } from "@/lib/journal/auth";
import { ROLE_LABEL } from "@/lib/journal/roles";
import { signOutAction } from "./actions";
import "./studio.css";

export const metadata: Metadata = { title: { default: "SEO Studio", template: "%s | SEO Studio" }, robots: { index: false, follow: false, nocache: true } };

/** Signed in: the sidebar and the screen. Signed out: only the screen (the sign-in page). */
async function Shell({ children }: { children: React.ReactNode }) {
  const u = await currentUser();
  if (!u) return <>{children}</>;
  return (
    <div className="sd-shell">
      <aside className="sd-side">
        <StudioNav role={u.role} />
        <form action={signOutAction} className="sd-account">
          <span className="sd-who">{u.email}</span>
          <span className="sd-role">{ROLE_LABEL[u.role]}</span>
          <button type="submit" className="sd-link">Sign out</button>
        </form>
      </aside>
      <div className="sd-content">{children}</div>
    </div>
  );
}

/** CAFE360 SEO Studio: the private dashboard for the Journal and the site's search settings. */
export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="studio">
      <header className="sd-bar">
        <Link href="/studio" className="sd-brand"><strong>CAFE360</strong> SEO Studio</Link>
        <a className="sd-bar-site" href="/" target="_blank" rel="noopener">View site ↗</a>
      </header>
      <Suspense fallback={<main className="sd-main"><p>Loading…</p></main>}><Shell>{children}</Shell></Suspense>
    </div>
  );
}
