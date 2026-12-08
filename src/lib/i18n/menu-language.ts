"use client";
import { useSyncExternalStore } from "react";
import { DEFAULT_LOCALE, english, isLocale, loadDict, localeMeta, textsFor, type Dict, type LocaleCode, type LocaleMeta, type Texts } from "./menu-locales";

/**
 * The menu's chosen language, remembered in this browser. The page is built in English; a stored
 * choice is applied right after it loads, once its file has arrived, so the text changes once and
 * never shows keys. Changing language never touches the order.
 */
const KEY = "cafe360-menu-language";
export type MenuLanguage = { code: LocaleCode; meta: LocaleMeta; dict: Dict; t: Texts };
const make = (code: LocaleCode, dict: Dict): MenuLanguage => ({ code, meta: localeMeta(code), dict, t: textsFor(dict) });
const START = make(DEFAULT_LOCALE, english);
let current = START;
let wanted: LocaleCode = DEFAULT_LOCALE;
let started = false;
const subs = new Set<() => void>();

export function setMenuLanguage(code: LocaleCode) {
  wanted = code;
  try { window.localStorage.setItem(KEY, code); } catch { /* not remembered, still applied */ }
  loadDict(code).then(
    (dict) => { if (wanted !== code) return; current = make(code, dict); subs.forEach((f) => f()); },
    () => { /* the file could not be fetched: stay in the current language */ },
  );
}

const start = () => {
  if (started) return;
  started = true;
  let saved: string | null = null;
  try { saved = window.localStorage.getItem(KEY); } catch { /* blocked storage */ }
  if (isLocale(saved) && saved !== DEFAULT_LOCALE) setMenuLanguage(saved);
};
const subscribe = (f: () => void) => { subs.add(f); start(); return () => { subs.delete(f); }; };
export const useMenuLanguage = () => useSyncExternalStore(subscribe, () => current, () => START);
