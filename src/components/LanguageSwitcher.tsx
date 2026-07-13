import { useI18n } from "../i18n/useI18n";
import type { Locale } from "../i18n/translations";

const LOCALES: Locale[] = ["en", "fr"];

export default function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();

  return (
    <div className="language-switcher">
      <span className="language-switcher-label">{t("language.label")}</span>
      <div className="language-switcher-options" role="group" aria-label={t("language.label")}>
        {LOCALES.map((option) => (
          <button
            key={option}
            className={`language-switcher-button${locale === option ? " language-switcher-button-active" : ""}`}
            type="button"
            aria-pressed={locale === option}
            onClick={() => setLocale(option)}
          >
            {t(option === "en" ? "language.en" : "language.fr")}
          </button>
        ))}
      </div>
    </div>
  );
}
