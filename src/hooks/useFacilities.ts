import { useEffect, useRef, useState } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import type { FacilityFeatureCollection } from "../types/facility";
import { toI18nError } from "../i18n/translations";
import { useGeoJsonTiles } from "./useGeoJsonTiles";
import { fetchGeoJson } from "../utils/fetchGeoJson";
import {
  FACILITIES_MIN_ZOOM,
  getFacilityTileUrl,
  getVisibleFacilityTileIds,
} from "../utils/facilityTiles";

const FACILITIES_SEARCH_URL = "/data/facilities-search.geojson";

const EMPTY_COLLECTION: FacilityFeatureCollection = {
  type: "FeatureCollection",
  features: [],
};

type UseFacilitiesOptions = {
  forceLoad?: boolean;
};

export function useFacilities(map: MapLibreMap | null, options?: UseFacilitiesOptions) {
  const forceLoad = options?.forceLoad ?? false;
  const {
    data: facilities,
    isLoading: tilesLoading,
    error: tilesError,
  } = useGeoJsonTiles({
    map,
    minZoom: FACILITIES_MIN_ZOOM,
    getVisibleTileIds: getVisibleFacilityTileIds,
    getTileUrl: getFacilityTileUrl,
    statusFailedKey: "facilities.statusFailed",
    loadFailedKey: "facilities.loadFailed",
    emptyCollection: EMPTY_COLLECTION,
  });
  const [searchFacilities, setSearchFacilities] =
    useState<FacilityFeatureCollection>(EMPTY_COLLECTION);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const searchLoadedRef = useRef(false);
  const searchGenerationRef = useRef(0);

  useEffect(() => {
    if (!forceLoad || searchLoadedRef.current) {
      return undefined;
    }

    const controller = new AbortController();
    const generation = searchGenerationRef.current + 1;
    searchGenerationRef.current = generation;
    const timeout = window.setTimeout(() => {
      setSearchLoading(true);

      void fetchGeoJson<FacilityFeatureCollection>(FACILITIES_SEARCH_URL, {
        signal: controller.signal,
        statusFailedKey: "facilities.statusFailed",
        loadFailedKey: "facilities.loadFailed",
      })
        .then((collection) => {
          if (searchGenerationRef.current !== generation) {
            return;
          }

          searchLoadedRef.current = true;
          setSearchFacilities(collection);
          setSearchError("");
        })
        .catch((loadError: unknown) => {
          if (
            searchGenerationRef.current === generation &&
            !(loadError instanceof DOMException && loadError.name === "AbortError")
          ) {
            setSearchError(
              loadError instanceof Error ? loadError.message : toI18nError("facilities.loadFailed"),
            );
          }
        })
        .finally(() => {
          if (searchGenerationRef.current === generation) {
            setSearchLoading(false);
          }
        });
    }, 0);

    return () => {
      window.clearTimeout(timeout);
      searchGenerationRef.current += 1;
      controller.abort();
    };
  }, [forceLoad]);

  const error = tilesError || searchError;

  return {
    facilities,
    searchFacilities,
    isLoading: tilesLoading || searchLoading,
    error,
  };
}
