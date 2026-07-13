import type { LineString, Point, Position } from "geojson";

export const FRANCE_ENVELOPE = {
  xmin: -556597,
  ymin: 5163753,
  xmax: 1175317,
  ymax: 6621293,
};

function webMercatorToWgs84(x: number, y: number): Position {
  const lon = (x / 20037508.34) * 180;
  const latRadians = (y / 20037508.34) * Math.PI;
  const lat = (180 / Math.PI) * (2 * Math.atan(Math.exp(latRadians)) - Math.PI / 2);

  return [lon, lat];
}

export function esriPointToGeoJson(geometry?: { x: number; y: number }): Point | null {
  if (!geometry || !Number.isFinite(geometry.x) || !Number.isFinite(geometry.y)) {
    return null;
  }

  const [lon, lat] = webMercatorToWgs84(geometry.x, geometry.y);

  return {
    type: "Point",
    coordinates: [lon, lat],
  };
}

export function esriPathsToGeoJson(geometry?: { paths?: number[][][] }): LineString | null {
  const path = geometry?.paths?.[0];

  if (!path || path.length < 2) {
    return null;
  }

  const coordinates = path
    .map(([x, y]) => webMercatorToWgs84(x, y))
    .filter(([lon, lat]) => Number.isFinite(lon) && Number.isFinite(lat));

  if (coordinates.length < 2) {
    return null;
  }

  return {
    type: "LineString",
    coordinates,
  };
}
