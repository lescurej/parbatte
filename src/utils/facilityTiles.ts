import type { Map } from "maplibre-gl";
import { VIEWPORT_PADDING } from "../config/mapViewport";
import { getVisibleTileIds } from "./franceTiles";

export const FACILITIES_MIN_ZOOM = 10;

export function getFacilityTileUrl(tileId: string): string {
  return `/data/facilities-tiles/${tileId}.geojson`;
}

export function getVisibleFacilityTileIds(map: Map): string[] {
  return getVisibleTileIds(map, VIEWPORT_PADDING);
}
