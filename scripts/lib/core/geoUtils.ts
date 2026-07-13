import type { Position } from "geojson";

export function getDistanceMeters(a: Position, b: Position): number {
  const earthRadius = 6371000;
  const [lon1, lat1] = a;
  const [lon2, lat2] = b;
  const lat1Rad = toRadians(lat1);
  const lat2Rad = toRadians(lat2);
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const haversine =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1Rad) * Math.cos(lat2Rad) * Math.sin(dLon / 2) ** 2;

  return 2 * earthRadius * Math.asin(Math.sqrt(haversine));
}

function toRadians(value: number): number {
  return (value * Math.PI) / 180;
}

function toDegrees(value: number): number {
  return (value * 180) / Math.PI;
}

export function getSegmentBearing(start: Position, end: Position): number {
  const deltaLon = end[0] - start[0];
  const deltaLat = end[1] - start[1];

  if (deltaLon === 0 && deltaLat === 0) {
    return 0;
  }

  return (Math.atan2(deltaLon, deltaLat) * 180) / Math.PI;
}

export function offsetPointMeters(
  origin: Position,
  bearingDegrees: number,
  distanceMeters: number,
): Position {
  const earthRadius = 6371000;
  const bearingRadians = toRadians(bearingDegrees);
  const latRadians = toRadians(origin[1]);
  const lonRadians = toRadians(origin[0]);
  const angularDistance = distanceMeters / earthRadius;

  const lat2 = Math.asin(
    Math.sin(latRadians) * Math.cos(angularDistance) +
      Math.cos(latRadians) * Math.sin(angularDistance) * Math.cos(bearingRadians),
  );
  const lon2 =
    lonRadians +
    Math.atan2(
      Math.sin(bearingRadians) * Math.sin(angularDistance) * Math.cos(latRadians),
      Math.cos(angularDistance) - Math.sin(latRadians) * Math.sin(lat2),
    );

  return [toDegrees(lon2), toDegrees(lat2)];
}
