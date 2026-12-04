"use client";
import { useSyncExternalStore } from "react";

/** Whether the site menu is open. Shared by the top bar and the landing page's own links. */
let open = false;
const subs = new Set<() => void>();
export const setMenu = (next: boolean) => {
  if (open === next) return;
  open = next;
  subs.forEach((f) => f());
};
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useMenu = () => useSyncExternalStore(subscribe, () => open, () => false);
