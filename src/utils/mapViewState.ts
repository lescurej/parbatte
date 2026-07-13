export type MapViewState = {
  lng: number;
  lat: number;
  zoom: number;
};

export const DEFAULT_MAP_VIEW: MapViewState = {
  lng: 2.35,
  lat: 46.65,
  zoom: 5.6,
};

export const MAP_MIN_ZOOM = 4;
export const MAP_MAX_ZOOM = 19;

const STORAGE_KEY = "parbatte-map-view";

function parseCoordinate(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, value));
}

function parseZoom(value: unknown, fallback: number): number {
  return parseCoordinate(value, fallback, MAP_MIN_ZOOM, MAP_MAX_ZOOM);
}

export function normalizeMapViewState(state: Partial<MapViewState>): MapViewState {
  return {
    lng: parseCoordinate(state.lng, DEFAULT_MAP_VIEW.lng, -180, 180),
    lat: parseCoordinate(state.lat, DEFAULT_MAP_VIEW.lat, -85, 85),
    zoom: parseZoom(state.zoom, DEFAULT_MAP_VIEW.zoom),
  };
}

export function loadMapViewState(): MapViewState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return DEFAULT_MAP_VIEW;
    }

    const parsed = JSON.parse(stored) as Partial<MapViewState>;
    return normalizeMapViewState(parsed);
  } catch {
    return DEFAULT_MAP_VIEW;
  }
}

export function persistMapViewState(state: MapViewState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeMapViewState(state)));
  } catch {
    return;
  }
}

export function readMapViewState(map: { getCenter: () => { lng: number; lat: number }; getZoom: () => number }): MapViewState {
  const center = map.getCenter();
  return normalizeMapViewState({
    lng: center.lng,
    lat: center.lat,
    zoom: map.getZoom(),
  });
}
