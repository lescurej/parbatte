import type { Position } from "geojson";

export type Bounds = {
  south: number;
  west: number;
  north: number;
  east: number;
};

export function isPositionInBounds(position: Position, bounds: Bounds): boolean {
  return (
    position[0] >= bounds.west &&
    position[0] <= bounds.east &&
    position[1] >= bounds.south &&
    position[1] <= bounds.north
  );
}

export function clipSegmentToBounds(
  start: Position,
  end: Position,
  bounds: Bounds,
): [Position, Position] | null {
  const deltaX = end[0] - start[0];
  const deltaY = end[1] - start[1];
  const p = [-deltaX, deltaX, -deltaY, deltaY];
  const q = [
    start[0] - bounds.west,
    bounds.east - start[0],
    start[1] - bounds.south,
    bounds.north - start[1],
  ];
  let minimum = 0;
  let maximum = 1;

  for (let index = 0; index < p.length; index += 1) {
    if (p[index] === 0) {
      if (q[index] < 0) {
        return null;
      }
      continue;
    }

    const ratio = q[index] / p[index];

    if (p[index] < 0) {
      minimum = Math.max(minimum, ratio);
    } else {
      maximum = Math.min(maximum, ratio);
    }

    if (minimum > maximum) {
      return null;
    }
  }

  return [
    [start[0] + minimum * deltaX, start[1] + minimum * deltaY],
    [start[0] + maximum * deltaX, start[1] + maximum * deltaY],
  ];
}

function positionsEqual(left: Position, right: Position): boolean {
  return Math.abs(left[0] - right[0]) < 1e-10 && Math.abs(left[1] - right[1]) < 1e-10;
}

export function clipLineStringToBounds(
  coordinates: Position[],
  bounds: Bounds,
): Position[][] {
  const fragments: Position[][] = [];
  let current: Position[] = [];

  for (let index = 1; index < coordinates.length; index += 1) {
    const segment = clipSegmentToBounds(coordinates[index - 1], coordinates[index], bounds);

    if (!segment) {
      if (current.length > 1) {
        fragments.push(current);
      }
      current = [];
      continue;
    }

    if (current.length === 0 || !positionsEqual(current[current.length - 1], segment[0])) {
      if (current.length > 1) {
        fragments.push(current);
      }
      current = [segment[0], segment[1]];
    } else if (!positionsEqual(current[current.length - 1], segment[1])) {
      current.push(segment[1]);
    }
  }

  if (current.length > 1) {
    fragments.push(current);
  }

  return fragments;
}
