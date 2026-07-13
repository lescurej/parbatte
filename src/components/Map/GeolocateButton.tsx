import { useI18n } from "../../i18n/useI18n";

type GeolocateButtonProps = {
  isLocating: boolean;
  onLocate: () => void;
};

export default function GeolocateButton({ isLocating, onLocate }: GeolocateButtonProps) {
  const { t } = useI18n();

  return (
    <button
        className={`fab${isLocating ? " fab-loading" : ""}`}
        type="button"
        aria-label={isLocating ? t("geolocation.locating") : t("geolocation.useMyLocation")}
        disabled={isLocating}
        onClick={onLocate}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.75" />
          <path
            d="M12 2v3M12 19v3M2 12h3M19 12h3"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      </button>
  );
}
