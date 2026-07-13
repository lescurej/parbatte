import type { Map } from "maplibre-gl";
import { VIEWPORT_PADDING } from "../config/mapViewport";
import { getVisibleTileIds } from "./franceTiles";

export const MILESTONES_MIN_ZOOM = 12;

export function getMilestoneTileUrl(tileId: string): string {
  return `/data/milestones-tiles/${tileId}.geojson`;
}

export function getVisibleMilestoneTileIds(map: Map): string[] {
  return getVisibleTileIds(map, VIEWPORT_PADDING);
}

export function getMilestoneColor(source: string): string {
  switch (source) {
    case "osm":
      return "#16a34a";
    case "vnf":
      return "#2563eb";
    case "computed":
      return "#64748b";
    default:
      return "#334155";
  }
}
