import { NextResponse, type NextRequest } from "next/server";

// A first gate for the studio and the CRMS. It never grants access by itself: every private page
// and action checks the session and the role again on the server (lib/journal/auth, lib/crms/auth).
// It turns away requests without a session cookie early, and keeps both out of search engines and caches.
const STUDIO_COOKIE = "c360_studio";
const CRMS_COOKIE = "c360_crms";
const CRMS_OPEN = new Set(["/crms", "/crms/admin/login", "/crms/employee/login"]);

export function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const crms = path === "/crms" || path.startsWith("/crms/");
  const open = crms ? CRMS_OPEN.has(path) : path === "/studio/login";
  const signedIn = !!req.cookies.get(crms ? CRMS_COOKIE : STUDIO_COOKIE)?.value;
  const res = !open && !signedIn ? NextResponse.redirect(new URL(crms ? "/crms" : "/studio/login", req.url)) : NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("Referrer-Policy", "same-origin");
  res.headers.set("X-Frame-Options", "DENY");
  return res;
}

export const config = { matcher: ["/studio", "/studio/:path*", "/crms", "/crms/:path*"] };
