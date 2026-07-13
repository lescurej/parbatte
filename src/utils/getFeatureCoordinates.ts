import type { Position } from "geojson";
import type { FacilityFeature } from "../types/facility";

function toLngLat(position: Position): [number, number] {
  return [position[0], position[1]];
}

export function getFacilityCoordinates(feature: FacilityFeature): [number, number] {
  if (feature.geometry.type === "Point") {
    return toLngLat(feature.geometry.coordinates);
  }

  return toLngLat(feature.geometry.coordinates[0]);
}
