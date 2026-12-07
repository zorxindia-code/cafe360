"use server";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { ArticleValidationError } from "@/lib/journal/article";
import { requireUser, signIn, signOut } from "@/lib/journal/auth";
import { MAX_UPLOAD_BYTES, UploadError } from "@/lib/journal/media";
import { JOURNAL_TAG } from "@/lib/journal/public";
import * as store from "@/lib/journal/store";

/**
 * Everything the studio changes goes through these actions. Each one checks the session and role
 * itself. Publishing, unpublishing and deleting refresh the public Journal, its articles and the
 * sitemap at once (they all read the "journal" cache tag).
 */
export type Result<T = undefined> = { ok: true; data: T } | { ok: false; field?: string; message: string };

const fail = (e: unknown): Result<never> => {
  if (e instanceof ArticleValidationError) return { ok: false, field: e.field, message: e.message };
  if (e instanceof UploadError) return { ok: false, message: e.message };
  if (e instanceof Error && e.message === "Only a publisher can do this") return { ok: false, message: e.message };
  if (e && typeof e === "object" && "digest" in e) throw e; // redirects
  console.error("Studio:", e);
  return { ok: false, message: "Something went wrong. Nothing was changed; please try again." };
};

export async function signInAction(_prev: string | null, form: FormData): Promise<string | null> {
  const r = await signIn(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
  if (!r.ok) return r.message;
  redirect("/studio");
}

export async function signOutAction() {
  await signOut();
  redirect("/studio/login");
}

export async function createAction() {
  const u = await requireUser("editor");
  const id = await store.createArticle(u.email);
  redirect(`/studio/articles/${id}`);
}

export async function saveAction(id: string, fields: Record<string, unknown>): Promise<Result<store.StudioArticle>> {
  try {
    const u = await requireUser("editor");
    return { ok: true, data: await store.saveDraft(id, fields, u.email) };
  } catch (e) { return fail(e); }
}

/** Saves the editor's fields, then publishes that saved draft. */
export async function publishAction(id: string, fields: Record<string, unknown>): Promise<Result<store.StudioArticle>> {
  try {
    const u = await requireUser("publisher");
    await store.saveDraft(id, fields, u.email);
    const { article } = await store.publish(id, u.email);
    updateTag(JOURNAL_TAG);
    return { ok: true, data: article };
  } catch (e) { return fail(e); }
}

export async function unpublishAction(id: string): Promise<Result<store.StudioArticle>> {
  try {
    const u = await requireUser("publisher");
    const { article } = await store.unpublish(id, u.email);
    updateTag(JOURNAL_TAG);
    return { ok: true, data: article };
  } catch (e) { return fail(e); }
}

export async function deleteAction(id: string): Promise<Result> {
  try {
    await requireUser("publisher");
    await store.deleteArticle(id);
    updateTag(JOURNAL_TAG);
  } catch (e) { return fail(e); }
  redirect("/studio");
}

export async function uploadAction(form: FormData): Promise<Result<store.MediaItem>> {
  try {
    const u = await requireUser("editor");
    const file = form.get("file");
    if (!(file instanceof File)) return { ok: false, message: "Choose an image file." };
    if (file.size > MAX_UPLOAD_BYTES) return { ok: false, message: "Images must be at most 4 MB." };
    return { ok: true, data: await store.storeImage(new Uint8Array(await file.arrayBuffer()), u.email) };
  } catch (e) { return fail(e); }
}

export async function mediaAction(): Promise<Result<store.MediaItem[]>> {
  try {
    await requireUser("editor");
    return { ok: true, data: await store.listMedia() };
  } catch (e) { return fail(e); }
}
