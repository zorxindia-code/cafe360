/**
 * Every public navigation in one place: the landing screen's links, the full-screen menu and the
 * footer all read from here, so they can never disagree.
 */
export type NavLink = { label: string; href: string };

export const home: NavLink = { label: "Home", href: "/" };
export const menu: NavLink = { label: "Menu", href: "/menu" };
export const story: NavLink = { label: "Our Story", href: "/about" };
/** The Journal lives at /blog: the usual address for articles, under the public name JOURNAL. */
export const journal: NavLink = { label: "Journal", href: "/blog" };
/** The one place for the café's address, hours and contact details. */
export const visit: NavLink = { label: "Visit Us", href: "/visit-us" };

/** The landing screen, top left (VISIT US sits on its own, top right). */
export const links = [menu, story, journal] as const;
/** The full-screen menu and the footer: exactly these, in this order. */
export const menuItems = [home, menu, story, journal, visit] as const;
