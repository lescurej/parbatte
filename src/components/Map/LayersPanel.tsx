import { useI18n } from "../../i18n/useI18n";
import type { TranslationKey } from "../../i18n/translations";
import type { MapLayerSettings } from "../../utils/mapLayerSettings";
import { LAYER_ICONS, MAP_LAYERS } from "./layerIcons";

type LayersPanelProps = {
  layerSettings: MapLayerSettings;
  onLayerOpacityChange: (layer: keyof MapLayerSettings, value: number) => void;
  onClose: () => void;
};

const LAYER_LABEL_KEY: Record<keyof MapLayerSettings, TranslationKey> = {
  vector: "layers.vector",
  satellite: "layers.satellite",
  waterways: "layers.waterways",
};

const LAYER_DESCRIPTION_KEY: Record<keyof MapLayerSettings, TranslationKey> = {
  vector: "layers.vector.description",
  satellite: "layers.satellite.description",
  waterways: "layers.waterways.description",
};

export default function LayersPanel({
  layerSettings,
  onLayerOpacityChange,
  onClose,
}: LayersPanelProps) {
  const { t } = useI18n();

  return (
    <div className="search-overlay" onClick={onClose}>
      <section
        className="layers-panel"
        role="dialog"
        aria-modal="true"
        aria-label={t("layers.panel.title")}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="layers-panel-header">
          <div className="layers-panel-heading">
            <h2>{t("layers.panel.title")}</h2>
            <p>{t("layers.panel.subtitle")}</p>
          </div>
          <button className="search-panel-close" type="button" aria-label={t("layers.close")} onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="layers-panel-list">
          {MAP_LAYERS.map((layer) => {
            const percent = Math.round(layerSettings[layer] * 100);

            return (
              <article key={layer} className="layers-panel-item">
                <div className="layers-panel-item-main">
                  <span className="layers-panel-icon">{LAYER_ICONS[layer]}</span>
                  <div className="layers-panel-copy">
                    <strong>{t(LAYER_LABEL_KEY[layer])}</strong>
                    <p>{t(LAYER_DESCRIPTION_KEY[layer])}</p>
                  </div>
                </div>
                <label className="layers-panel-control">
                  <span className="layers-panel-control-label">{t("layers.opacity")}</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percent}
                    aria-valuetext={`${percent}%`}
                    onChange={(event) =>
                      onLayerOpacityChange(layer, Number(event.target.value) / 100)
                    }
                  />
                  <span className="layers-panel-percent">{percent}%</span>
                </label>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
