import type { MilestoneFeature, MilestoneSource } from "../../../src/types/milestone";
import { filterRedundantComputedMilestones } from "../../../src/utils/filterRedundantComputedMilestones";
import { getDistanceMeters } from "../core/geoUtils";

const MERGE_DISTANCE_METERS = 120;

const SOURCE_PRIORITY: Record<MilestoneSource, number> = {
  osm: 3,
  vnf: 2,
  computed: 1,
};

function normalizeWaterwayName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function waterwaysRelated(left?: string, right?: string): boolean {
  if (!left || !right) {
    return true;
  }

  const a = normalizeWaterwayName(left);
  const b = normalizeWaterwayName(right);

  return a === b || a.includes(b) || b.includes(a);
}

function pkMatches(left: number, right: number): boolean {
  return Math.abs(left - right) < 0.15 || Math.round(left) === Math.round(right);
}

function shouldMerge(left: MilestoneFeature, right: MilestoneFeature): boolean {
  if (!pkMatches(left.properties.pk, right.properties.pk)) {
    return false;
  }

  if (!waterwaysRelated(left.properties.waterway, right.properties.waterway)) {
    return false;
  }

  return (
    getDistanceMeters(left.geometry.coordinates, right.geometry.coordinates) <= MERGE_DISTANCE_METERS
  );
}

function pickPreferred(left: MilestoneFeature, right: MilestoneFeature): MilestoneFeature {
  const leftPriority = SOURCE_PRIORITY[left.properties.source];
  const rightPriority = SOURCE_PRIORITY[right.properties.source];

  if (leftPriority !== rightPriority) {
    return leftPriority > rightPriority ? left : right;
  }

  return left;
}

export function deduplicateMilestones(features: MilestoneFeature[]): MilestoneFeature[] {
  const kept: MilestoneFeature[] = [];

  for (const feature of features) {
    const duplicateIndex = kept.findIndex((candidate) => shouldMerge(candidate, feature));

    if (duplicateIndex === -1) {
      kept.push(feature);
      continue;
    }

    kept[duplicateIndex] = pickPreferred(kept[duplicateIndex], feature);
  }

  return filterRedundantComputedMilestones(kept);
}
