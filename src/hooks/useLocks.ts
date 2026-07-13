import { useEffect, useRef, useState } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import type { LockFeatureCollection } from "../types/lock";
import { toI18nError } from "../i18n/translations";
import { useGeoJsonTiles } from "./useGeoJsonTiles";
import { fetchGeoJson } from "../utils/fetchGeoJson";
import {
  getLockTileUrl,
  getVisibleLockTileIds,
  LOCKS_TILE_MIN_ZOOM,
} from "../utils/lockTiles";
import { normalizeLockCollection } from "../utils/normalizeLocks";

const LOCKS_SEARCH_URL = "/data/locks-search.geojson";

const EMPTY_COLLECTION: LockFeatureCollection = {
  type: "FeatureCollection",
  features: [],
};

type UseLocksOptions = {
  forceLoadSearch?: boolean;
};

export function useLocks(map: MapLibreMap | null, options?: UseLocksOptions) {
  const forceLoadSearch = options?.forceLoadSearch ?? false;
  const {
    data: locks,
    isLoading: tilesLoading,
    error: tilesError,
  } = useGeoJsonTiles({
    map,
    minZoom: LOCKS_TILE_MIN_ZOOM,
    getVisibleTileIds: getVisibleLockTileIds,
    getTileUrl: getLockTileUrl,
    statusFailedKey: "locks.statusFailed",
    loadFailedKey: "locks.loadFailed",
    emptyCollection: EMPTY_COLLECTION,
  });
  const [searchLocks, setSearchLocks] = useState<LockFeatureCollection>(EMPTY_COLLECTION);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const searchLoadedRef = useRef(false);
  const searchGenerationRef = useRef(0);

  useEffect(() => {
    if (!forceLoadSearch || searchLoadedRef.current) {
      return undefined;
    }

    const controller = new AbortController();
    const generation = searchGenerationRef.current + 1;
    searchGenerationRef.current = generation;

    setSearchLoading(true);

    void fetchGeoJson<LockFeatureCollection>(LOCKS_SEARCH_URL, {
      signal: controller.signal,
      statusFailedKey: "locks.statusFailed",
      loadFailedKey: "locks.loadFailed",
    })
      .then((collection) => {
        if (searchGenerationRef.current !== generation) {
          return;
        }

        searchLoadedRef.current = true;
        setSearchLocks(normalizeLockCollection(collection));
        setSearchError("");
      })
      .catch((loadError: unknown) => {
        if (
          searchGenerationRef.current === generation &&
          !(loadError instanceof DOMException && loadError.name === "AbortError")
        ) {
          setSearchError(
            loadError instanceof Error ? loadError.message : toI18nError("locks.loadFailed"),
          );
        }
      })
      .finally(() => {
        if (searchGenerationRef.current === generation) {
          setSearchLoading(false);
        }
      });

    return () => {
      searchGenerationRef.current += 1;
      controller.abort();
    };
  }, [forceLoadSearch]);

  return {
    locks,
    searchLocks,
    isLoading: tilesLoading || searchLoading,
    error: tilesError || searchError,
  };
}
