import { journalConfigured } from "@/lib/journal/db";
import { readImage } from "@/lib/journal/store";

/**
 * Uploaded Journal images: /media/<id>.<ext>. Ids are random and files never change, so they are
 * cached for a year. Sent with a fixed image type, nosniff and a locked-down policy, so an upload
 * can never act as a page.
 */
export async function GET(_req: Request, ctx: RouteContext<"/media/[file]">) {
  const { file } = await ctx.params;
  const m = /^([0-9a-f]{24})\.(jpg|png|webp|gif)$/.exec(file);
  if (!m || !journalConfigured()) return new Response("Not found", { status: 404 });
  const img = await readImage(m[1], m[2]);
  if (!img) return new Response("Not found", { status: 404, headers: { "cache-control": "public, max-age=60" } });
  return new Response(new Uint8Array(img.bytes), {
    headers: {
      "content-type": img.mime,
      "content-length": String(img.bytes.length),
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; sandbox",
    },
  });
}
