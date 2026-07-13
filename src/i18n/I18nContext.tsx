import { useEffect, useMemo, useState, type ReactNode } from "react";
import { translate, type Locale } from "./translations";
import { I18nContext, type I18nContextValue } from "./i18nContextValue";

const STORAGE_KEY = "parbatte-locale";

function getDefaultLocale(): Locale {
  const stored = localStorage.getItem(STORAGE_KEY);

  if (stored === "en" || stored === "fr") {
    return stored;
  }

  return navigator.language.toLowerCase().startsWith("fr") ? "fr" : "en";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(getDefaultLocale);

  const setLocale = (nextLocale: Locale) => {
    setLocaleState(nextLocale);
    localStorage.setItem(STORAGE_KEY, nextLocale);
  };

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      t: (key, params) => translate(locale, key, params),
    }),
    [locale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
