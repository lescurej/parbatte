import type { Position } from "geojson";
import type { WaterwayFeatureCollection } from "../../../src/types/geo";
import { projectPointOnLine } from "./lineGeometry";

const CELL_SIZE_DEGREES = 0.015;

type Segment = {
  start: Position;
  end: Position;
};

export type WaterwaySegmentIndex = Map<string, Segment[]>;

function getCellKeysForSegment(start: Position, end: Position): string[] {
  const west = Math.min(start[0], end[0]);
  const east = Math.max(start[0], end[0]);
  const south = Math.min(start[1], end[1]);
  const north = Math.max(start[1], end[1]);
  const minX = Math.floor(west / CELL_SIZE_DEGREES);
  const maxX = Math.floor(east / CELL_SIZE_DEGREES);
  const minY = Math.floor(south / CELL_SIZE_DEGREES);
  const maxY = Math.floor(north / CELL_SIZE_DEGREES);
  const keys: string[] = [];

  for (let x = minX; x <= maxX; x += 1) {
    for (let y = minY; y <= maxY; y += 1) {
      keys.push(`${x}:${y}`);
    }
  }

  return keys;
}

export function buildWaterwaySegmentIndex(waterways: WaterwayFeatureCollection): WaterwaySegmentIndex {
  const index: WaterwaySegmentIndex = new Map();

  for (const feature of waterways.features) {
    if (feature.geometry.type !== "LineString") {
      continue;
    }

    const coordinates = feature.geometry.coordinates as Position[];

    for (let segmentIndex = 1; segmentIndex < coordinates.length; segmentIndex += 1) {
      const segment = {
        start: coordinates[segmentIndex - 1],
        end: coordinates[segmentIndex],
      };

      for (const key of getCellKeysForSegment(segment.start, segment.end)) {
        const bucket = index.get(key);

        if (bucket) {
          bucket.push(segment);
        } else {
          index.set(key, [segment]);
        }
      }
    }
  }

  return index;
}

function getNearbySegments(point: Position, index: WaterwaySegmentIndex, ring = 2): Segment[] {
  const [lon, lat] = point;
  const centerX = Math.floor(lon / CELL_SIZE_DEGREES);
  const centerY = Math.floor(lat / CELL_SIZE_DEGREES);
  const segments: Segment[] = [];
  const seen = new Set<Segment>();

  for (let deltaX = -ring; deltaX <= ring; deltaX += 1) {
    for (let deltaY = -ring; deltaY <= ring; deltaY += 1) {
      const bucket = index.get(`${centerX + deltaX}:${centerY + deltaY}`);

      if (!bucket) {
        continue;
      }

      for (const segment of bucket) {
        if (seen.has(segment)) {
          continue;
        }

        seen.add(segment);
        segments.push(segment);
      }
    }
  }

  return segments;
}

function getMinDistanceToSegments(point: Position, segments: Segment[]): number {
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const segment of segments) {
    const projection = projectPointOnLine(point, [segment.start, segment.end]);

    if (!projection) {
      continue;
    }

    bestDistance = Math.min(bestDistance, projection.distanceFromLineMeters);
  }

  return bestDistance;
}

export function getPointDistanceToWaterwayMeters(
  point: Position,
  index: WaterwaySegmentIndex,
  maxDistanceMeters: number,
): number {
  let ring = 2;
  let bestDistance = Number.POSITIVE_INFINITY;

  while (ring <= 12) {
    const segments = getNearbySegments(point, index, ring);

    if (segments.length > 0) {
      bestDistance = Math.min(bestDistance, getMinDistanceToSegments(point, segments));
    }

    if (bestDistance <= maxDistanceMeters) {
      return bestDistance;
    }

    const searchRadiusMeters = ring * CELL_SIZE_DEGREES * 111_000;

    if (searchRadiusMeters > maxDistanceMeters * 4) {
      break;
    }

    ring += 2;
  }

  return bestDistance;
}
