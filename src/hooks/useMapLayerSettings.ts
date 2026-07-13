import { useCallback, useEffect, useState } from "react";
import type { Map } from "maplibre-gl";
import {
  applyMapLayerSettings,
  clampLayerOpacity,
  loadMapLayerSettings,
  persistMapLayerSettings,
  type MapLayerSettings,
} from "../utils/mapLayerSettings";

export function useMapLayerSettings(map: Map | null, isReady: boolean) {
  const [layerSettings, setLayerSettings] = useState<MapLayerSettings>(loadMapLayerSettings);

  useEffect(() => {
    if (!map || !isReady) {
      return;
    }

    applyMapLayerSettings(map, layerSettings);
  }, [isReady, layerSettings, map]);

  useEffect(() => {
    const timeout = window.setTimeout(() => persistMapLayerSettings(layerSettings), 250);
    return () => window.clearTimeout(timeout);
  }, [layerSettings]);

  const setLayerOpacity = useCallback((layer: keyof MapLayerSettings, value: number) => {
    setLayerSettings((current) => ({
      ...current,
      [layer]: clampLayerOpacity(value),
    }));
  }, []);

  return { layerSettings, setLayerOpacity, setLayerSettings };
}
