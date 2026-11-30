"use client";

// Language context: page.tsx picks the language, every component reads its
// strings with useT(). Strings live in lib/i18n.ts.
import { createContext, useContext } from "react";
import { DICTS, type Dict, type Lang } from "@/lib/i18n";

const I18nContext = createContext<Dict>(DICTS.en);

export function I18nProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <I18nContext.Provider value={DICTS[lang]}>{children}</I18nContext.Provider>;
}

export function useT(): Dict {
  return useContext(I18nContext);
}
