/**
 * The outlined title on the left of the top bar.
 *
 * Home page: one entry per section, in page order, matched by the section's element inside
 * <main>. A section that is not on the page (reviews, until there are confirmed ones) is skipped.
 * A name shows once its section reaches the bar; until "About" does (the landing screen and the
 * strip of words under it) there is none. The footer has none either: the bar folds away there.
 */
export const homeSections = [
  { match: ".weare", title: "About" },
  { match: ".mood", title: "Your mood" },
  { match: ".reviews", title: "Reviews" },
  { match: ".bento", title: "Culture" },
  { match: ".cta", title: "Visit us" },
  { match: ".visit", title: "Find us" },
] as const;

/** Other pages show their own name; a Journal article shows "Journal". */
export const pageTitles: Record<string, string> = {
  "/menu": "Menu",
  "/about": "Our story",
  "/visit-us": "Visit us",
  "/blog": "Journal",
};
export const titleFor = (path: string) => pageTitles[path] ?? (path.startsWith("/blog/") ? "Journal" : "");
