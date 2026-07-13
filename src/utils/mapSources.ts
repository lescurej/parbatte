import type { GeoJSONSource, Map } from "maplibre-gl";

export function getGeoJsonSource(map: Map, sourceId: string): GeoJSONSource | undefined {
  const source = map.getSource(sourceId);

  if (!source || source.type !== "geojson") {
    return undefined;
  }

  return source as GeoJSONSource;
}
