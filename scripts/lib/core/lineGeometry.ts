import type { Position } from "geojson";
import { getDistanceMeters } from "./geoUtils";

export type LineProjection = {
  point: Position;
  distanceAlongMeters: number;
  distanceFromLineMeters: number;
};

function interpolatePosition(start: Position, end: Position, ratio: number): Position {
  return [
    start[0] + (end[0] - start[0]) * ratio,
    start[1] + (end[1] - start[1]) * ratio,
  ];
}

export function getLineLengthMeters(coordinates: Position[]): number {
  let total = 0;

  for (let index = 1; index < coordinates.length; index += 1) {
    total += getDistanceMeters(coordinates[index - 1], coordinates[index]);
  }

  return total;
}

export function getPointAlongLine(coordinates: Position[], distanceMeters: number): Position | null {
  if (coordinates.length === 0) {
    return null;
  }

  if (coordinates.length === 1 || distanceMeters <= 0) {
    return coordinates[0];
  }

  let remaining = distanceMeters;

  for (let index = 1; index < coordinates.length; index += 1) {
    const start = coordinates[index - 1];
    const end = coordinates[index];
    const segmentLength = getDistanceMeters(start, end);

    if (segmentLength === 0) {
      continue;
    }

    if (remaining <= segmentLength) {
      return interpolatePosition(start, end, remaining / segmentLength);
    }

    remaining -= segmentLength;
  }

  return coordinates[coordinates.length - 1];
}

export function projectPointOnLine(point: Position, coordinates: Position[]): LineProjection | null {
  if (coordinates.length === 0) {
    return null;
  }

  if (coordinates.length === 1) {
    return {
      point: coordinates[0],
      distanceAlongMeters: 0,
      distanceFromLineMeters: getDistanceMeters(point, coordinates[0]),
    };
  }

  let bestDistanceAlong = 0;
  let bestDistanceFromLine = Number.POSITIVE_INFINITY;
  let bestPoint = coordinates[0];
  let traversed = 0;

  for (let index = 1; index < coordinates.length; index += 1) {
    const start = coordinates[index - 1];
    const end = coordinates[index];
    const segmentLength = getDistanceMeters(start, end);

    if (segmentLength === 0) {
      continue;
    }

    const ratio = Math.min(
      1,
      Math.max(
        0,
        ((point[0] - start[0]) * (end[0] - start[0]) + (point[1] - start[1]) * (end[1] - start[1])) /
          ((end[0] - start[0]) ** 2 + (end[1] - start[1]) ** 2 || 1),
      ),
    );
    const projected = interpolatePosition(start, end, ratio);
    const distanceFromLine = getDistanceMeters(point, projected);

    if (distanceFromLine < bestDistanceFromLine) {
      bestDistanceFromLine = distanceFromLine;
      bestDistanceAlong = traversed + segmentLength * ratio;
      bestPoint = projected;
    }

    traversed += segmentLength;
  }

  return {
    point: bestPoint,
    distanceAlongMeters: bestDistanceAlong,
    distanceFromLineMeters: bestDistanceFromLine,
  };
}
