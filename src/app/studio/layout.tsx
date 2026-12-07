import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { currentUser } from "@/lib/journal/auth";
import { signOutAction } from "./actions";
import "./studio.css";

export const metadata: Metadata = { title: { default: "SEO Studio", template: "%s | SEO Studio" }, robots: { index: false, follow: false, nocache: true } };

async function Account() {
  const u = await currentUser();
  if (!u) return null;
  return (
    <form action={signOutAction} className="sd-account">
      <span>{u.email} · {u.role === "publisher" ? "Publisher" : "Editor"}</span>
      <button type="submit" className="sd-link">Sign out</button>
    </form>
  );
}

/** CAFE360 SEO Studio: the private place where Journal articles are written and published. */
export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="studio">
      <header className="sd-bar">
        <Link href="/studio" className="sd-brand"><strong>CAFE360</strong> SEO Studio <span>Journal</span></Link>
        <Suspense fallback={null}><Account /></Suspense>
      </header>
      <Suspense fallback={<main className="sd-main"><p>Loading…</p></main>}>{children}</Suspense>
    </div>
  );
}
