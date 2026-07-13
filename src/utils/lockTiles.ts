import type { Map } from "maplibre-gl";
import { VIEWPORT_PADDING } from "../config/mapViewport";
import { getVisibleTileIds } from "./franceTiles";

export const LOCKS_TILE_MIN_ZOOM = 7;

export function getLockTileUrl(tileId: string): string {
  return `/data/locks-tiles/${tileId}.geojson`;
}

export function getVisibleLockTileIds(map: Map): string[] {
  return getVisibleTileIds(map, VIEWPORT_PADDING);
}
