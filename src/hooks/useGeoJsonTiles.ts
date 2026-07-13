import { useEffect, useRef, useState } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import type { FeatureCollection } from "geojson";
import { toI18nError, type TranslationKey } from "../i18n/translations";
import { fetchGeoJson } from "../utils/fetchGeoJson";

type UseGeoJsonTilesOptions<T extends FeatureCollection> = {
  map: MapLibreMap | null;
  enabled?: boolean;
  minZoom: number;
  getVisibleTileIds: (map: MapLibreMap) => string[];
  getTileUrl: (tileId: string) => string;
  statusFailedKey: TranslationKey;
  loadFailedKey: TranslationKey;
  emptyCollection: T;
};

export function useGeoJsonTiles<T extends FeatureCollection>({
  map,
  enabled = true,
  minZoom,
  getVisibleTileIds,
  getTileUrl,
  statusFailedKey,
  loadFailedKey,
  emptyCollection,
}: UseGeoJsonTilesOptions<T>) {
  const [data, setData] = useState<T>(emptyCollection);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const tileCacheRef = useRef<Map<string, T>>(new Map());
  const pendingTilesRef = useRef(0);

  useEffect(() => {
    if (!map || !enabled) {
      return undefined;
    }

    let disposed = false;
    const tileControllers = new Map<string, AbortController>();

    const updateLoadingState = () => {
      setIsLoading(pendingTilesRef.current > 0);
    };

    const publishVisibleTiles = () => {
      if (disposed || map.getZoom() < minZoom) {
        setData(emptyCollection);
        return;
      }

      const tileIds = getVisibleTileIds(map);
      setData({
        type: "FeatureCollection",
        features: tileIds.flatMap((tileId) => tileCacheRef.current.get(tileId)?.features ?? []),
      } as T);
    };

    const syncVisibleTiles = () => {
      if (map.getZoom() < minZoom) {
        for (const controller of tileControllers.values()) {
          controller.abort();
        }
        tileControllers.clear();
        pendingTilesRef.current = 0;
        updateLoadingState();
        publishVisibleTiles();
        return;
      }

      const neededTileIds = new Set(getVisibleTileIds(map));

      for (const [tileId, controller] of tileControllers) {
        if (!neededTileIds.has(tileId)) {
          controller.abort();
          tileControllers.delete(tileId);
        }
      }

      publishVisibleTiles();

      for (const tileId of neededTileIds) {
        if (tileCacheRef.current.has(tileId) || tileControllers.has(tileId)) {
          continue;
        }

        const controller = new AbortController();
        tileControllers.set(tileId, controller);
        pendingTilesRef.current += 1;
        updateLoadingState();

        void fetchGeoJson<T>(getTileUrl(tileId), {
          signal: controller.signal,
          statusFailedKey,
          loadFailedKey,
        })
          .then((collection) => {
            if (disposed) {
              return;
            }

            tileCacheRef.current.set(tileId, collection);
            setError("");
            publishVisibleTiles();
          })
          .catch((loadError: unknown) => {
            if (!(loadError instanceof DOMException && loadError.name === "AbortError")) {
              setError(
                loadError instanceof Error ? loadError.message : toI18nError(loadFailedKey),
              );
            }
          })
          .finally(() => {
            if (tileControllers.get(tileId) === controller) {
              tileControllers.delete(tileId);
            }
            pendingTilesRef.current = Math.max(0, pendingTilesRef.current - 1);
            updateLoadingState();
          });
      }
    };

    queueMicrotask(syncVisibleTiles);
    map.on("moveend", syncVisibleTiles);
    map.on("zoomend", syncVisibleTiles);

    return () => {
      disposed = true;
      map.off("moveend", syncVisibleTiles);
      map.off("zoomend", syncVisibleTiles);
      for (const controller of tileControllers.values()) {
        controller.abort();
      }
      tileControllers.clear();
      pendingTilesRef.current = 0;
    };
  }, [
    emptyCollection,
    enabled,
    getTileUrl,
    getVisibleTileIds,
    loadFailedKey,
    map,
    minZoom,
    statusFailedKey,
  ]);

  return { data, isLoading, error };
}
