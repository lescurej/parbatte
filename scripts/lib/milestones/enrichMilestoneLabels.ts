import type { Position } from "geojson";
import type { MilestoneFeature } from "../../../src/types/milestone";
import type { WaterwayFeatureCollection } from "../../../src/types/geo";
import { getSegmentBearing, offsetPointMeters } from "../core/geoUtils";
import { projectPointOnLine } from "../core/lineGeometry";

export const MILESTONE_LABEL_OFFSET_METERS = 18;
export const MILESTONE_LABEL_MAX_WATERWAY_DISTANCE_METERS = 250;
const CELL_SIZE_DEGREES = 0.015;

type Segment = {
  start: Position;
  end: Position;
};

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

function buildWaterwaySegmentIndex(waterways: WaterwayFeatureCollection): Map<string, Segment[]> {
  const index = new Map<string, Segment[]>();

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

function getNearbySegments(point: Position, index: Map<string, Segment[]>, ring = 2): Segment[] {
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

function getLabelPosition(point: Position, segmentIndex: Map<string, Segment[]>): Position {
  let bestDistance = Number.POSITIVE_INFINITY;
  let bestSegment: Segment | null = null;

  for (const segment of getNearbySegments(point, segmentIndex)) {
    const projection = projectPointOnLine(point, [segment.start, segment.end]);

    if (!projection || projection.distanceFromLineMeters >= bestDistance) {
      continue;
    }

    bestDistance = projection.distanceFromLineMeters;
    bestSegment = segment;
  }

  if (!bestSegment || bestDistance > MILESTONE_LABEL_MAX_WATERWAY_DISTANCE_METERS) {
    return offsetPointMeters(point, 0, MILESTONE_LABEL_OFFSET_METERS);
  }

  const waterwayBearing = getSegmentBearing(bestSegment.start, bestSegment.end);
  return offsetPointMeters(point, waterwayBearing + 90, MILESTONE_LABEL_OFFSET_METERS);
}

export function enrichMilestoneLabels(
  milestones: MilestoneFeature[],
  waterways: WaterwayFeatureCollection,
): MilestoneFeature[] {
  const segmentIndex = buildWaterwaySegmentIndex(waterways);

  return milestones.map((milestone) => {
    const point = milestone.geometry.coordinates as Position;
    const labelPosition = getLabelPosition(point, segmentIndex);

    return {
      ...milestone,
      properties: {
        ...milestone.properties,
        labelLon: labelPosition[0],
        labelLat: labelPosition[1],
      },
    };
  });
}
