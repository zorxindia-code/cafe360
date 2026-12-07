import { NextResponse, type NextRequest } from "next/server";

// A first gate for the studio only. It never grants access by itself: every studio page and
// action checks the session and the role again on the server (lib/journal/auth). It turns away
// requests without a session cookie early, and keeps the studio out of search engines and caches.
const SESSION_COOKIE = "c360_studio";

export function proxy(req: NextRequest) {
  const open = req.nextUrl.pathname === "/studio/login";
  const res = !open && !req.cookies.get(SESSION_COOKIE)?.value ? NextResponse.redirect(new URL("/studio/login", req.url)) : NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("Referrer-Policy", "same-origin");
  res.headers.set("X-Frame-Options", "DENY");
  return res;
}

export const config = { matcher: ["/studio", "/studio/:path*"] };
