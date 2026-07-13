import type { Map as MapLibreMap } from "maplibre-gl";
import type { MilestoneFeatureCollection } from "../types/milestone";
import { useGeoJsonTiles } from "./useGeoJsonTiles";
import {
  getMilestoneTileUrl,
  getVisibleMilestoneTileIds,
  MILESTONES_MIN_ZOOM,
} from "../utils/milestoneTiles";

const EMPTY_COLLECTION: MilestoneFeatureCollection = {
  type: "FeatureCollection",
  features: [],
};

type UseMilestonesOptions = {
  enabled?: boolean;
};

export function useMilestones(map: MapLibreMap | null, options: UseMilestonesOptions = {}) {
  const enabled = options.enabled ?? true;
  const { data, isLoading, error } = useGeoJsonTiles({
    map,
    enabled,
    minZoom: MILESTONES_MIN_ZOOM,
    getVisibleTileIds: getVisibleMilestoneTileIds,
    getTileUrl: getMilestoneTileUrl,
    statusFailedKey: "milestones.statusFailed",
    loadFailedKey: "milestones.loadFailed",
    emptyCollection: EMPTY_COLLECTION,
  });

  return { milestones: data, isLoading, error };
}
