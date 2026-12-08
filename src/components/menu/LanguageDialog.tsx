"use client";
import { LOCALES } from "@/lib/i18n/menu-locales";
import { setMenuLanguage, useMenuLanguage } from "@/lib/i18n/menu-language";
import { useDialog } from "./useDialog";

/** The twelve menu languages, each named in its own language (and its own direction) */
export default function LanguageDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useDialog(open, onClose);
  const { t, code } = useMenuLanguage();
  return (
    <dialog ref={ref} className="sheet sheet-lang" aria-labelledby="lang-d-title">
      <div className="sheet-in">
        <header className="sheet-head">
          <h2 id="lang-d-title" className="sheet-eyebrow">{t.ui("selectLanguage")}</h2>
          <button type="button" className="sheet-x" aria-label={t.ui("close")} onClick={() => ref.current?.close()}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9m0-9l-9 9" /></svg>
          </button>
        </header>
        <ul className="lang-list">
          {LOCALES.map((l) => (
            <li key={l.code}>
              <button
                type="button" lang={l.code} dir={l.dir} aria-current={l.code === code ? "true" : undefined}
                onClick={() => { setMenuLanguage(l.code); ref.current?.close(); }}
              >
                <span className="lang-native">{l.nativeName}</span>
                <span className="lang-en" lang="en" dir="ltr">{l.englishName}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
