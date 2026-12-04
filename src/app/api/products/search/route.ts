import type { NextRequest } from "next/server";
import { getCategories, searchMenu } from "@/lib/catalogue";
import { MAX_QUERY, normalizeQuery } from "@/lib/menu-search";

/**
 * GET /api/products/search?q=avocado&category=fresh-start
 *
 *   q         words to look for in names, categories, descriptions and ingredients. Optional: without
 *             it, every product of the category. Any case and spacing; parts of words count.
 *   category  a category slug (as in /menu?category=), or "all". Optional.
 *
 * 200  { query, category, count, products }   query as searched (tidied), category null for all
 * 400  { error }                              a parameter given twice, a search over 100
 *                                             characters, or an unknown category (with the list)
 * Other methods get 405 from Next.js.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const qs = params.getAll("q");
  const cs = params.getAll("category");
  if (qs.length > 1 || cs.length > 1) return refuse("Give each parameter once.");

  const q = normalizeQuery(qs[0] ?? "");
  if (q.length > MAX_QUERY) return refuse(`The search is too long: ${MAX_QUERY} characters at most.`);

  const asked = (cs[0] ?? "").trim().toLowerCase();
  const categories = await getCategories();
  const category = asked === "all" ? "" : asked;
  if (category && !categories.some((c) => c.slug === category)) {
    return refuse("Unknown category.", { categories: ["all", ...categories.map((c) => c.slug)] });
  }

  const products = await searchMenu({ q, category });
  return Response.json(
    { query: q, category: category || null, count: products.length, products },
    // The menu only changes with a new deployment
    { headers: { "Cache-Control": "public, max-age=60" } },
  );
}

const refuse = (error: string, extra?: Record<string, unknown>) =>
  Response.json({ error, ...extra }, { status: 400, headers: { "Cache-Control": "no-store" } });
