import type { MilestoneFeature } from "../types/milestone";

function getDistanceMeters(
  left: MilestoneFeature["geometry"]["coordinates"],
  right: MilestoneFeature["geometry"]["coordinates"],
): number {
  const earthRadius = 6371000;
  const [lon1, lat1] = left;
  const [lon2, lat2] = right;
  const lat1Rad = (lat1 * Math.PI) / 180;
  const lat2Rad = (lat2 * Math.PI) / 180;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const haversine =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1Rad) * Math.cos(lat2Rad) * Math.sin(dLon / 2) ** 2;

  return 2 * earthRadius * Math.asin(Math.sqrt(haversine));
}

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
  return Math.abs(left - right) < 0.5 || Math.round(left) === Math.round(right);
}

function isCoveredByOfficial(computed: MilestoneFeature, official: MilestoneFeature): boolean {
  if (official.properties.source === "computed") {
    return false;
  }

  if (!pkMatches(official.properties.pk, computed.properties.pk)) {
    return false;
  }

  if (!waterwaysRelated(official.properties.waterway, computed.properties.waterway)) {
    return false;
  }

  return (
    getDistanceMeters(official.geometry.coordinates, computed.geometry.coordinates) <= 1200
  );
}

export function filterRedundantComputedMilestones(features: MilestoneFeature[]): MilestoneFeature[] {
  const officials = features.filter((feature) => feature.properties.source !== "computed");

  if (officials.length === 0) {
    return features;
  }

  return features.filter((feature) => {
    if (feature.properties.source !== "computed") {
      return true;
    }

    return !officials.some((official) => isCoveredByOfficial(feature, official));
  });
}
