"use client";
import { useSyncExternalStore } from "react";
import * as cart from "./cart";
import type { CartLine } from "./cart";

/**
 * The visitor's order in this browser. It survives reloads and language changes (localStorage), is
 * checked against the current menu every time it is read back, and stays in step across tabs.
 * Nothing clears it on its own: only the visitor does, with New order or by removing lines.
 */
const KEY = "cafe360-cart-v1";
const EMPTY: readonly CartLine[] = [];
let lines: readonly CartLine[] = EMPTY;
let loaded = false;
const subs = new Set<() => void>();

const read = () => {
  try {
    const raw = window.localStorage.getItem(KEY);
    lines = raw ? cart.restore(JSON.parse(raw)).lines : EMPTY;
  } catch {
    lines = EMPTY; // unreadable or blocked storage: start empty
  }
};
const ensure = () => {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  read();
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY && e.key !== null) return;
    read();
    subs.forEach((f) => f());
  });
};
const commit = (next: readonly CartLine[]) => {
  ensure();
  lines = next.length ? next : EMPTY;
  try {
    if (lines.length) window.localStorage.setItem(KEY, JSON.stringify({ v: 1, lines })); else window.localStorage.removeItem(KEY);
  } catch { /* private mode or full: the order still works for this visit */ }
  subs.forEach((f) => f());
};

export const order = {
  add: (line: CartLine) => commit(cart.add((ensure(), lines), line)),
  setQty: (key: string, qty: number) => commit(cart.setQty((ensure(), lines), key, qty)),
  replace: (key: string, line: CartLine) => commit(cart.replace((ensure(), lines), key, line)),
  /** The standard product (no choices, no note) at this quantity: added, changed, or taken away at 0 */
  setPlain: (id: string, qty: number) => {
    ensure();
    const key = cart.lineKey({ id });
    commit(lines.some((l) => cart.lineKey(l) === key) ? cart.setQty(lines, key, qty) : qty > 0 ? cart.add(lines, { id, qty }) : lines);
  },
  clear: () => commit(EMPTY),
};

const subscribe = (f: () => void) => { ensure(); subs.add(f); return () => { subs.delete(f); }; };
/** The order's lines; empty on the server and during hydration */
export const useOrder = () => useSyncExternalStore(subscribe, () => (ensure(), lines), () => EMPTY);
