import type { ReactNode } from "react";
import { useI18n } from "../i18n/useI18n";
import type { TranslationKey } from "../i18n/translations";

export type ViewMode = "map" | "list" | "settings";

type NavRailProps = {
  value: ViewMode;
  onChange: (value: ViewMode) => void;
};

type NavItem = {
  id: ViewMode;
  labelKey: TranslationKey;
  icon: ReactNode;
};

const NAV_ITEMS: NavItem[] = [
  {
    id: "map",
    labelKey: "view.map",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path d="M9 4v14M15 6v14" stroke="currentColor" strokeWidth="1.75" />
      </svg>
    ),
  },
  {
    id: "list",
    labelKey: "view.list",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: "settings",
    labelKey: "view.settings",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
          stroke="currentColor"
          strokeWidth="1.75"
        />
        <path
          d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
          stroke="currentColor"
          strokeWidth="1.75"
        />
      </svg>
    ),
  },
];

export default function NavRail({ value, onChange }: NavRailProps) {
  const { t } = useI18n();

  return (
    <nav className="nav-rail" aria-label={t("view.mode")}>
      {NAV_ITEMS.map((item) => {
        const active = value === item.id;
        return (
          <button
            key={item.id}
            className={`nav-rail-button${active ? " nav-rail-button-active" : ""}`}
            type="button"
            aria-label={t(item.labelKey)}
            aria-current={active ? "page" : undefined}
            onClick={() => onChange(item.id)}
          >
            {item.icon}
          </button>
        );
      })}
    </nav>
  );
}
