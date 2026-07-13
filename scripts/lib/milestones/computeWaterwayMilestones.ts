import type { Position } from "geojson";
import type { MilestoneFeature } from "../../../src/types/milestone";
import type { WaterwayFeature, WaterwayFeatureCollection } from "../../../src/types/geo";
import {
  getLineLengthMeters,
  getPointAlongLine,
  projectPointOnLine,
} from "../core/lineGeometry";
import { formatMilestoneLabel } from "./parseMilestonePk";

const OFFICIAL_MAX_DISTANCE_FROM_LINE_METERS = 180;
const OFFICIAL_GAP_METERS = 1000;
const MIN_WATERWAY_LENGTH_METERS = 8000;
const PK_INTERVAL_METERS = 1000;

function getWaterwayName(feature: WaterwayFeature): string {
  return feature.properties.tags?.name?.trim() || "";
}

function normalizeWaterwayName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function waterwayNamesMatch(left: string, right: string): boolean {
  const a = normalizeWaterwayName(left);
  const b = normalizeWaterwayName(right);

  if (!a || !b) {
    return false;
  }

  return a === b || a.includes(b) || b.includes(a);
}

function buildFeatureId(waterwayId: string, pk: number, coordinates: Position): string {
  return `computed/${waterwayId}/${pk.toFixed(3)}/${coordinates[0].toFixed(5)},${coordinates[1].toFixed(5)}`;
}

function emitMilestone(
  waterwayId: string,
  waterwayName: string,
  pk: number,
  coordinates: Position,
  updatedAt: string,
): MilestoneFeature {
  const roundedPk = Math.round(pk * 10) / 10;
  const id = buildFeatureId(waterwayId, roundedPk, coordinates);
  const formattedPk = formatMilestoneLabel(roundedPk);

  return {
    type: "Feature",
    id,
    geometry: {
      type: "Point",
      coordinates,
    },
    properties: {
      id,
      pk: roundedPk,
      label: `~${formattedPk}`,
      waterway: waterwayName || undefined,
      source: "computed",
      updatedAt,
    },
  };
}

function getLineBounds(coordinates: Position[]) {
  let west = Number.POSITIVE_INFINITY;
  let south = Number.POSITIVE_INFINITY;
  let east = Number.NEGATIVE_INFINITY;
  let north = Number.NEGATIVE_INFINITY;

  for (const [lon, lat] of coordinates) {
    west = Math.min(west, lon);
    south = Math.min(south, lat);
    east = Math.max(east, lon);
    north = Math.max(north, lat);
  }

  return { west, south, east, north };
}

function getNearbyOfficialMilestones(
  coordinates: Position[],
  officialMilestones: MilestoneFeature[],
): MilestoneFeature[] {
  const bounds = getLineBounds(coordinates);
  const padding = 0.02;

  return officialMilestones.filter((milestone) => {
    if (milestone.properties.source === "computed") {
      return false;
    }

    const [lon, lat] = milestone.geometry.coordinates;
    return (
      lon >= bounds.west - padding &&
      lon <= bounds.east + padding &&
      lat >= bounds.south - padding &&
      lat <= bounds.north + padding
    );
  });
}

function getOfficialCoverageDistances(
  coordinates: Position[],
  officialMilestones: MilestoneFeature[],
  waterwayName: string,
): number[] {
  const nearby = getNearbyOfficialMilestones(coordinates, officialMilestones);
  const distances: number[] = [];

  for (const milestone of nearby) {
    const projection = projectPointOnLine(milestone.geometry.coordinates, coordinates);

    if (!projection || projection.distanceFromLineMeters > OFFICIAL_MAX_DISTANCE_FROM_LINE_METERS) {
      continue;
    }

    if (
      milestone.properties.waterway &&
      waterwayName &&
      !waterwayNamesMatch(milestone.properties.waterway, waterwayName)
    ) {
      continue;
    }

    distances.push(projection.distanceAlongMeters);
  }

  if (distances.length > 0) {
    return distances;
  }

  for (const milestone of nearby) {
    const projection = projectPointOnLine(milestone.geometry.coordinates, coordinates);

    if (!projection || projection.distanceFromLineMeters > OFFICIAL_MAX_DISTANCE_FROM_LINE_METERS) {
      continue;
    }

    distances.push(projection.distanceAlongMeters);
  }

  return distances;
}

function hasOfficialNearDistance(
  officialDistances: number[],
  targetDistanceMeters: number,
): boolean {
  for (const distanceAlong of officialDistances) {
    if (Math.abs(distanceAlong - targetDistanceMeters) <= OFFICIAL_GAP_METERS) {
      return true;
    }
  }

  return false;
}

function computeForWaterway(
  feature: WaterwayFeature,
  officialMilestones: MilestoneFeature[],
  updatedAt: string,
): MilestoneFeature[] {
  if (feature.geometry.type !== "LineString") {
    return [];
  }

  const waterwayName = getWaterwayName(feature);

  if (!waterwayName) {
    return [];
  }

  const coordinates = feature.geometry.coordinates as Position[];
  const lineLength = getLineLengthMeters(coordinates);

  if (lineLength < MIN_WATERWAY_LENGTH_METERS) {
    return [];
  }

  const waterwayId = String(feature.id ?? feature.properties.id);
  const officialDistances = getOfficialCoverageDistances(
    coordinates,
    officialMilestones,
    waterwayName,
  );
  const milestones: MilestoneFeature[] = [];
  const seen = new Set<number>();

  for (let distance = 0; distance <= lineLength; distance += PK_INTERVAL_METERS) {
    if (hasOfficialNearDistance(officialDistances, distance)) {
      continue;
    }

    const pk = Math.round(distance / PK_INTERVAL_METERS);

    if (seen.has(pk)) {
      continue;
    }

    const point = getPointAlongLine(coordinates, distance);

    if (!point) {
      continue;
    }

    seen.add(pk);
    milestones.push(emitMilestone(waterwayId, waterwayName, pk, point, updatedAt));
  }

  return milestones;
}

export function computeWaterwayMilestones(
  waterways: WaterwayFeatureCollection,
  officialMilestones: MilestoneFeature[],
  updatedAt: string,
): MilestoneFeature[] {
  const longestByName = new Map<string, WaterwayFeature>();

  for (const feature of waterways.features) {
    if (feature.geometry.type !== "LineString") {
      continue;
    }

    const waterwayName = getWaterwayName(feature);

    if (!waterwayName) {
      continue;
    }

    const key = normalizeWaterwayName(waterwayName);
    const lineLength = getLineLengthMeters(feature.geometry.coordinates as Position[]);
    const existing = longestByName.get(key);
    const existingLength =
      existing?.geometry.type === "LineString"
        ? getLineLengthMeters(existing.geometry.coordinates as Position[])
        : -1;

    if (lineLength > existingLength) {
      longestByName.set(key, feature);
    }
  }

  const byId = new Map<string, MilestoneFeature>();

  for (const feature of longestByName.values()) {
    const milestones = computeForWaterway(feature, officialMilestones, updatedAt);

    for (const milestone of milestones) {
      byId.set(milestone.properties.id, milestone);
    }
  }

  return [...byId.values()];
}
