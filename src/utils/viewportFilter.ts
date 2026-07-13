import type { Feature, Geometry } from "geojson";

type Bounds = {
  south: number;
  west: number;
  north: number;
  east: number;
};

function isPointInBounds([lon, lat]: [number, number], bounds: Bounds): boolean {
  return lon >= bounds.west && lon <= bounds.east && lat >= bounds.south && lat <= bounds.north;
}

function isLineInBounds(coordinates: Array<[number, number]>, bounds: Bounds): boolean {
  for (const coordinate of coordinates) {
    if (isPointInBounds(coordinate, bounds)) {
      return true;
    }
  }

  return false;
}

export function filterPointFeatures<T extends Feature<Geometry>>(
  features: T[],
  bounds: Bounds,
): T[] {
  return features.filter((feature) => {
    if (feature.geometry.type !== "Point") {
      return false;
    }

    return isPointInBounds(feature.geometry.coordinates as [number, number], bounds);
  });
}

export function filterLineFeatures<T extends Feature<Geometry>>(
  features: T[],
  bounds: Bounds,
): T[] {
  return features.filter((feature) => {
    if (feature.geometry.type !== "LineString") {
      return false;
    }

    return isLineInBounds(feature.geometry.coordinates as Array<[number, number]>, bounds);
  });
}
