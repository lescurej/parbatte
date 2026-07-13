import { useCallback, useRef, useState } from "react";
import { useI18n } from "../../i18n/useI18n";
import type { MapLayerSettings } from "../../utils/mapLayerSettings";
import { LAYER_ICONS, MAP_LAYERS } from "./layerIcons";

type LayerMixerProps = {
  layerSettings: MapLayerSettings;
  onLayerOpacityChange: (layer: keyof MapLayerSettings, value: number) => void;
};

const FADER_DRAG_RANGE = 160;

function clampOpacity(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export default function LayerMixer({ layerSettings, onLayerOpacityChange }: LayerMixerProps) {
  const { t } = useI18n();
  const [activeLayer, setActiveLayer] = useState<keyof MapLayerSettings | null>(null);
  const dragRef = useRef<{
    layer: keyof MapLayerSettings;
    startY: number;
    startValue: number;
  } | null>(null);

  const finishDrag = useCallback(() => {
    dragRef.current = null;
    setActiveLayer(null);
  }, []);

  const handlePointerDown = useCallback(
    (layer: keyof MapLayerSettings, event: React.PointerEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      dragRef.current = {
        layer,
        startY: event.clientY,
        startValue: layerSettings[layer],
      };
      setActiveLayer(layer);
    },
    [layerSettings],
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      if (!dragRef.current) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      const deltaY = dragRef.current.startY - event.clientY;
      const nextValue = clampOpacity(dragRef.current.startValue + deltaY / FADER_DRAG_RANGE);
      onLayerOpacityChange(dragRef.current.layer, nextValue);
    },
    [onLayerOpacityChange],
  );

  const handlePointerEnd = useCallback((event: React.PointerEvent<HTMLButtonElement>) => {
    if (dragRef.current && event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    finishDrag();
  }, [finishDrag]);

  return (
    <div className="layer-mixer" role="group" aria-label={t("layers.mixer")}>
      {[...MAP_LAYERS].reverse().map((layer) => {
        const percent = Math.round(layerSettings[layer] * 100);
        const isActive = activeLayer === layer;

        return (
          <div
            key={layer}
            className={`layer-bubble-wrap${isActive ? " layer-bubble-wrap-active" : ""}`}
          >
            {isActive && (
              <div className="layer-fader" aria-hidden="true">
                <div className="layer-fader-track">
                  <div className="layer-fader-value" style={{ height: `${percent}%` }} />
                  <div className="layer-fader-thumb" style={{ bottom: `${percent}%` }} />
                </div>
                <span className="layer-fader-percent">{percent}%</span>
              </div>
            )}
            <button
              type="button"
              className={`fab layer-bubble${isActive ? " layer-bubble-active" : ""}`}
              aria-label={t(`layers.${layer}`)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              aria-valuetext={`${percent}%`}
              onPointerDown={(event) => handlePointerDown(layer, event)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
            >
              <span className="layer-bubble-fill" style={{ height: `${percent}%` }} />
              <span className="layer-bubble-label">{LAYER_ICONS[layer]}</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
