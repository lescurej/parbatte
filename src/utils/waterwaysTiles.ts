import type { Map } from "maplibre-gl";
import { WATERWAYS_TILE_PADDING } from "../config/mapViewport";
import { getTilesForBounds } from "./franceTiles";

export type WaterwayTileLevel = "overview" | "detail";

export const WATERWAYS_MIN_ZOOM = 4;
const WATERWAYS_DETAIL_MIN_ZOOM = 9;
const WATERWAYS_LAYER_PREFIX = "fr-waterways-line-";
const WATERWAYS_LABEL_LAYER_PREFIX = "fr-waterways-label-";
const WATERWAYS_SOURCE_PREFIX = "fr-waterways-";

export function getWaterwayTileLevel(zoom: number): WaterwayTileLevel {
  return zoom >= WATERWAYS_DETAIL_MIN_ZOOM ? "detail" : "overview";
}

export function getWaterwayTileUrl(level: WaterwayTileLevel, tileId: string): string {
  return `/data/waterways-tiles/${level}/${tileId}.geojson`;
}

export function makeWaterwayTileKey(level: WaterwayTileLevel, tileId: string): string {
  return `${level}:${tileId}`;
}

export function parseWaterwayTileKey(key: string): { level: WaterwayTileLevel; tileId: string } {
  const separatorIndex = key.indexOf(":");
  return {
    level: key.slice(0, separatorIndex) as WaterwayTileLevel,
    tileId: key.slice(separatorIndex + 1),
  };
}

export function getWaterwayLayerId(key: string): string {
  return `${WATERWAYS_LAYER_PREFIX}${key.replace(":", "-")}`;
}

export function getWaterwayLabelLayerId(key: string): string {
  return `${WATERWAYS_LABEL_LAYER_PREFIX}${key.replace(":", "-")}`;
}

export function getWaterwaySourceId(key: string): string {
  return `${WATERWAYS_SOURCE_PREFIX}${key.replace(":", "-")}`;
}

export function getWaterwayNameExpression(): ["get", string, ["get", string]] {
  return ["get", "name", ["get", "tags"]];
}

export function getVisibleWaterwayTileKeys(map: Map): string[] {
  const bounds = map.getBounds();
  const viewport = {
    south: bounds.getSouth() - WATERWAYS_TILE_PADDING,
    west: bounds.getWest() - WATERWAYS_TILE_PADDING,
    north: bounds.getNorth() + WATERWAYS_TILE_PADDING,
    east: bounds.getEast() + WATERWAYS_TILE_PADDING,
  };
  const level = getWaterwayTileLevel(map.getZoom());

  return getTilesForBounds(viewport).map((tile) => makeWaterwayTileKey(level, tile.id));
}
