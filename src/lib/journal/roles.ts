// Studio roles. Pure module, shared by the server checks and the screens (which only hide what the
// server would refuse anyway).

/**
 * editor  Content Editor: write and save drafts, upload images, preview.
 * seo     SEO Specialist: also publish, unpublish, archive, page and local SEO, redirects, media details.
 * admin   Administrator: everything, including deleting articles and images and the activity log.
 */
export type Role = "editor" | "seo" | "admin";
export const ROLE_RANK: Record<Role, number> = { editor: 1, seo: 2, admin: 3 };
export const ROLE_LABEL: Record<Role, string> = { editor: "Content Editor", seo: "SEO Specialist", admin: "Administrator" };

export function parseRole(raw: string | undefined): Role | null {
  if (raw === "editor" || raw === "seo" || raw === "admin") return raw;
  if (raw === "publisher") return "seo";
  return null;
}

export const atLeast = (role: Role, min: Role) => ROLE_RANK[role] >= ROLE_RANK[min];
