import { notFound, permanentRedirect, redirect } from "next/navigation";
import { findRedirect } from "@/lib/seo/redirects";
import { publicRedirects } from "@/lib/seo/settings";

/**
 * Any address without a page of its own: a redirect saved in the studio, or the 404 page. The
 * site's own pages always win over this route, so a redirect can never hide one.
 */
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const sources = (await publicRedirects()).map((r) => r.from).filter((p) => !p.startsWith("/blog/"));
  // Cache Components needs at least one entry; this one matches no redirect and is a 404
  return sources.length ? sources.map((p) => ({ path: p.slice(1).split("/") })) : [{ path: ["no-redirects-yet"] }];
}

export default async function Page({ params }: PageProps<"/[...path]">) {
  const { path } = await params;
  const r = findRedirect(await publicRedirects(), `/${path.join("/")}`);
  if (r) (r.permanent ? permanentRedirect : redirect)(r.to);
  notFound();
}
