import type { Metadata } from "next";
import { Suspense } from "react";
import "./crms.css";

export const metadata: Metadata = { title: { default: "CRMS", template: "%s | CAFE360 CRMS" }, robots: { index: false, follow: false, nocache: true } };

/** CAFE360 CRMS: the private staff attendance and leave system. None of the public site's header, footer, loader or animations. */
export default function CrmsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="crms">
      <Suspense fallback={<main className="cr-center"><p>Loading…</p></main>}>{children}</Suspense>
    </div>
  );
}
