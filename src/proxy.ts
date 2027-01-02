import { NextResponse, type NextRequest } from "next/server";

// A first gate for the studio and the CRMS. It never grants access by itself: every private page
// and action checks the session and the role again on the server (lib/journal/auth, lib/crms/auth).
// It turns away requests without a session cookie early, and keeps both out of search engines and caches.
const STUDIO_COOKIE = "c360_studio";
// Each CRMS role has its own cookie, sent only to its own area (see lib/crms/auth).
const CRMS_COOKIE = { admin: "c360_crms_admin", employee: "c360_crms_employee" } as const;
const CRMS_OPEN = new Set(["/crms", "/crms/admin/login", "/crms/employee/login"]);

export function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const crms = path === "/crms" || path.startsWith("/crms/");
  const area = crms ? (/^\/crms\/(admin|employee)(\/|$)/.exec(path)?.[1] as keyof typeof CRMS_COOKIE | undefined) : undefined;
  const open = crms ? CRMS_OPEN.has(path) : path === "/studio/login";
  const cookie = crms ? (area ? CRMS_COOKIE[area] : null) : STUDIO_COOKIE;
  const signedIn = !!cookie && !!req.cookies.get(cookie)?.value;
  const to = crms ? (area ? `/crms/${area}/login` : "/crms") : "/studio/login";
  const res = !open && !signedIn ? NextResponse.redirect(new URL(to, req.url)) : NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("Referrer-Policy", "same-origin");
  res.headers.set("X-Frame-Options", "DENY");
  return res;
}

export const config = { matcher: ["/studio", "/studio/:path*", "/crms", "/crms/:path*"] };
