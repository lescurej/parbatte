import { useEffect, useRef, useState } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import type { WaterwayFeatureCollection } from "../types/geo";
import { toI18nError } from "../i18n/translations";
import { fetchGeoJson } from "../utils/fetchGeoJson";
import type { MapLayerSettings } from "../utils/mapLayerSettings";
import { DEFAULT_MAP_LAYER_SETTINGS } from "../utils/mapLayerSettings";
import {
  getWaterwayLabelColor,
  getWaterwayLabelOpacity,
  getWaterwayLineColor,
  getWaterwayLineOpacity,
} from "../utils/waterwayStyle";
import {
  getVisibleWaterwayTileKeys,
  getWaterwayLabelLayerId,
  getWaterwayLayerId,
  getWaterwayNameExpression,
  getWaterwaySourceId,
  getWaterwayTileUrl,
  parseWaterwayTileKey,
  WATERWAYS_MIN_ZOOM,
} from "../utils/waterwaysTiles";

type UseWaterwaysTilesOptions = {
  beforeLayerId?: string;
  enabled?: boolean;
  layerSettings?: MapLayerSettings;
};

function countFeatures(keys: string[], cache: globalThis.Map<string, WaterwayFeatureCollection>): number {
  return keys.reduce((total, key) => total + (cache.get(key)?.features.length || 0), 0);
}

export function useWaterwaysTiles(map: MapLibreMap | null, options: UseWaterwaysTilesOptions = {}) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [featureCount, setFeatureCount] = useState(0);
  const cacheRef = useRef<globalThis.Map<string, WaterwayFeatureCollection>>(new globalThis.Map());
  const mountedKeysRef = useRef<Set<string>>(new Set());
  const pendingLoadsRef = useRef(0);
  const abortControllersRef = useRef<globalThis.Map<string, AbortController>>(new globalThis.Map());
  const beforeLayerIdRef = useRef(options.beforeLayerId);
  const layerSettingsRef = useRef<MapLayerSettings>(
    options.layerSettings ?? DEFAULT_MAP_LAYER_SETTINGS,
  );

  useEffect(() => {
    beforeLayerIdRef.current = options.beforeLayerId;
  }, [options.beforeLayerId]);

  useEffect(() => {
    layerSettingsRef.current = options.layerSettings ?? DEFAULT_MAP_LAYER_SETTINGS;
  }, [options.layerSettings]);

  const updateLoadingState = () => {
    setIsLoading(pendingLoadsRef.current > 0);
  };

  const updateWaterwayPaint = (targetMap: MapLibreMap) => {
    const { satellite, waterways } = layerSettingsRef.current;
    const lineColor = getWaterwayLineColor(satellite);
    const lineOpacity = getWaterwayLineOpacity(waterways);
    const labelColor = getWaterwayLabelColor(satellite);
    const labelOpacity = getWaterwayLabelOpacity(waterways);

    for (const key of mountedKeysRef.current) {
      const layerId = getWaterwayLayerId(key);
      const labelLayerId = getWaterwayLabelLayerId(key);

      if (targetMap.getLayer(layerId)) {
        targetMap.setPaintProperty(layerId, "line-color", lineColor);
        targetMap.setPaintProperty(layerId, "line-opacity", lineOpacity);
      }

      if (targetMap.getLayer(labelLayerId)) {
        targetMap.setPaintProperty(labelLayerId, "text-color", labelColor);
        targetMap.setPaintProperty(labelLayerId, "text-opacity", labelOpacity);
      }
    }
  };

  const removeTileFromMap = (targetMap: MapLibreMap, key: string) => {
    const layerId = getWaterwayLayerId(key);
    const labelLayerId = getWaterwayLabelLayerId(key);
    const sourceId = getWaterwaySourceId(key);

    if (targetMap.getLayer(labelLayerId)) {
      targetMap.removeLayer(labelLayerId);
    }

    if (targetMap.getLayer(layerId)) {
      targetMap.removeLayer(layerId);
    }

    if (targetMap.getSource(sourceId)) {
      targetMap.removeSource(sourceId);
    }

    mountedKeysRef.current.delete(key);
  };

  const addTileToMap = (targetMap: MapLibreMap, key: string, collection: WaterwayFeatureCollection) => {
    const layerId = getWaterwayLayerId(key);
    const labelLayerId = getWaterwayLabelLayerId(key);
    const sourceId = getWaterwaySourceId(key);
    const beforeLayerId =
      beforeLayerIdRef.current && targetMap.getLayer(beforeLayerIdRef.current)
        ? beforeLayerIdRef.current
        : undefined;
    const waterwayName = getWaterwayNameExpression();

    if (targetMap.getSource(sourceId)) {
      mountedKeysRef.current.add(key);
      return;
    }

    targetMap.addSource(sourceId, {
      type: "geojson",
      data: collection,
    });

    targetMap.addLayer(
      {
        id: layerId,
        type: "line",
        source: sourceId,
        minzoom: WATERWAYS_MIN_ZOOM,
        layout: {
          "line-cap": "round",
          "line-join": "round",
        },
        paint: {
          "line-color": getWaterwayLineColor(layerSettingsRef.current.satellite),
          "line-opacity": getWaterwayLineOpacity(layerSettingsRef.current.waterways),
          "line-width": ["interpolate", ["linear"], ["zoom"], 4, 2, 6, 3, 9, 4.5, 12, 6, 16, 9],
        },
      },
      beforeLayerId,
    );

    targetMap.addLayer(
      {
        id: labelLayerId,
        type: "symbol",
        source: sourceId,
        minzoom: WATERWAYS_MIN_ZOOM,
        filter: ["!=", ["coalesce", waterwayName, ""], ""],
        layout: {
          "symbol-placement": "line",
          "text-field": waterwayName,
          "text-font": ["Noto Sans Regular"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 4, 9, 8, 10, 12, 12, 16, 14, 20, 16],
          "text-max-angle": 45,
          "text-rotation-alignment": "map",
          "text-pitch-alignment": "map",
          "text-allow-overlap": true,
          "text-ignore-placement": true,
          "text-optional": false,
          "symbol-spacing": ["interpolate", ["linear"], ["zoom"], 4, 100, 10, 180, 16, 280],
        },
        paint: {
          "text-color": getWaterwayLabelColor(layerSettingsRef.current.satellite),
          "text-halo-color": "#ffffff",
          "text-halo-width": 1.5,
          "text-opacity": getWaterwayLabelOpacity(layerSettingsRef.current.waterways),
        },
      },
      beforeLayerId,
    );

    mountedKeysRef.current.add(key);
  };

  useEffect(() => {
    if (!map || !options.enabled) {
      return undefined;
    }

    let disposed = false;

    const clearAllTiles = () => {
      for (const key of [...mountedKeysRef.current]) {
        removeTileFromMap(map, key);
      }

      for (const controller of abortControllersRef.current.values()) {
        controller.abort();
      }

      abortControllersRef.current.clear();
      pendingLoadsRef.current = 0;
      updateLoadingState();
      setFeatureCount(0);
    };

    const syncVisibleTiles = () => {
      if (map.getZoom() < WATERWAYS_MIN_ZOOM) {
        clearAllTiles();
        return;
      }

      const neededKeys = new Set(getVisibleWaterwayTileKeys(map));

      for (const key of [...mountedKeysRef.current]) {
        if (!neededKeys.has(key)) {
          removeTileFromMap(map, key);
        }
      }

      for (const key of [...abortControllersRef.current.keys()]) {
        if (!neededKeys.has(key)) {
          abortControllersRef.current.get(key)?.abort();
          abortControllersRef.current.delete(key);
        }
      }

      setFeatureCount(countFeatures([...neededKeys], cacheRef.current));

      for (const key of neededKeys) {
        if (mountedKeysRef.current.has(key)) {
          continue;
        }

        const cached = cacheRef.current.get(key);

        if (cached) {
          addTileToMap(map, key, cached);
          setFeatureCount(countFeatures([...neededKeys], cacheRef.current));
          continue;
        }

        if (abortControllersRef.current.has(key)) {
          continue;
        }

        const controller = new AbortController();
        abortControllersRef.current.set(key, controller);
        pendingLoadsRef.current += 1;
        updateLoadingState();

        const { level, tileId } = parseWaterwayTileKey(key);

        void fetchGeoJson<WaterwayFeatureCollection>(getWaterwayTileUrl(level, tileId), {
          signal: controller.signal,
          statusFailedKey: "waterways.statusFailed",
          loadFailedKey: "waterways.loadFailed",
        })
          .then((collection) => {
            if (disposed) {
              return;
            }

            setError("");
            cacheRef.current.set(key, collection);

            if (!getVisibleWaterwayTileKeys(map).includes(key)) {
              return;
            }

            addTileToMap(map, key, collection);
            setFeatureCount(countFeatures(getVisibleWaterwayTileKeys(map), cacheRef.current));
          })
          .catch((loadError: unknown) => {
            if (loadError instanceof DOMException && loadError.name === "AbortError") {
              return;
            }

            setError(
              loadError instanceof Error ? loadError.message : toI18nError("waterways.loadFailed"),
            );
          })
          .finally(() => {
            if (abortControllersRef.current.get(key) === controller) {
              abortControllersRef.current.delete(key);
            }
            pendingLoadsRef.current = Math.max(0, pendingLoadsRef.current - 1);
            updateLoadingState();
          });
      }
    };

    syncVisibleTiles();
    map.on("moveend", syncVisibleTiles);
    map.on("zoomend", syncVisibleTiles);

    return () => {
      disposed = true;
      map.off("moveend", syncVisibleTiles);
      map.off("zoomend", syncVisibleTiles);
      clearAllTiles();
    };
  }, [map, options.enabled]);

  useEffect(() => {
    if (!map || !options.enabled) {
      return;
    }

    updateWaterwayPaint(map);
  }, [map, options.enabled, options.layerSettings]);

  return { isLoading, error, featureCount };
}
