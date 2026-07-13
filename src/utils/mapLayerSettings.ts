import type { Map, LayerSpecification } from "maplibre-gl";
import { SATELLITE_LAYER_ID } from "../config/mapStyles";

export type MapLayerSettings = {
  vector: number;
  satellite: number;
  waterways: number;
};

export const DEFAULT_MAP_LAYER_SETTINGS: MapLayerSettings = {
  vector: 1,
  satellite: 0.33,
  waterways: 0.5,
};

const STORAGE_KEY = "parbatte-map-layer-settings";

export function clampLayerOpacity(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function parseLayerOpacity(value: unknown, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }

  return clampLayerOpacity(value);
}

export function loadMapLayerSettings(): MapLayerSettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return DEFAULT_MAP_LAYER_SETTINGS;
    }

    const parsed = JSON.parse(stored) as Partial<MapLayerSettings>;
    return {
      vector: parseLayerOpacity(parsed.vector, DEFAULT_MAP_LAYER_SETTINGS.vector),
      satellite: parseLayerOpacity(parsed.satellite, DEFAULT_MAP_LAYER_SETTINGS.satellite),
      waterways: parseLayerOpacity(parsed.waterways, DEFAULT_MAP_LAYER_SETTINGS.waterways),
    };
  } catch {
    return DEFAULT_MAP_LAYER_SETTINGS;
  }
}

export function persistMapLayerSettings(settings: MapLayerSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    return;
  }
}

const APP_LAYER_PREFIXES = ["fr-", SATELLITE_LAYER_ID];

function isAppLayer(layerId: string): boolean {
  return APP_LAYER_PREFIXES.some((prefix) => layerId.startsWith(prefix));
}

function setStyleLayerOpacity(map: Map, layer: LayerSpecification, opacity: number): void {
  switch (layer.type) {
    case "fill":
      map.setPaintProperty(layer.id, "fill-opacity", opacity);
      break;
    case "line":
      map.setPaintProperty(layer.id, "line-opacity", opacity);
      break;
    case "symbol":
      map.setPaintProperty(layer.id, "text-opacity", opacity);
      map.setPaintProperty(layer.id, "icon-opacity", opacity);
      break;
    case "circle":
      map.setPaintProperty(layer.id, "circle-opacity", opacity);
      break;
    case "background":
      map.setPaintProperty(layer.id, "background-opacity", opacity);
      break;
    case "fill-extrusion":
      map.setPaintProperty(layer.id, "fill-extrusion-opacity", opacity);
      break;
    default:
      break;
  }
}

export function applyMapLayerSettings(map: Map, settings: MapLayerSettings): void {
  const layers = map.getStyle()?.layers ?? [];

  for (const layer of layers) {
    if (isAppLayer(layer.id)) {
      continue;
    }

    map.setLayoutProperty(layer.id, "visibility", settings.vector > 0 ? "visible" : "none");

    if (settings.vector > 0) {
      setStyleLayerOpacity(map, layer, settings.vector);
    }
  }

  if (map.getLayer(SATELLITE_LAYER_ID)) {
    map.setPaintProperty(SATELLITE_LAYER_ID, "raster-opacity", settings.satellite);
  }
}
