import type { LockFeature, LockFeatureCollection } from "../../../src/types/lock";
import type { WaterwayFeatureCollection } from "../../../src/types/geo";
import {
  buildWaterwaySegmentIndex,
  getPointDistanceToWaterwayMeters,
} from "../core/waterwayProximity";

export const LOCK_MAX_WATERWAY_DISTANCE_METERS = 250;

const DOWNGRADEABLE_STATUSES = new Set(["active", "unverified", "unknown"]);

function hasOfficialRegistry(source: unknown): boolean {
  const normalized = Array.isArray(source)
    ? source.map(String).join(",")
    : typeof source === "string"
      ? source
      : "";

  return normalized.split(",").some((entry) => entry.trim() === "euris");
}

export function applyWaterwayProximityStatus(
  feature: LockFeature,
  distanceToWaterwayMeters: number,
  maxDistanceMeters = LOCK_MAX_WATERWAY_DISTANCE_METERS,
): LockFeature {
  const status = feature.properties.operationalStatus || "active";

  if (!DOWNGRADEABLE_STATUSES.has(status)) {
    return feature;
  }

  if (hasOfficialRegistry(feature.properties.source)) {
    return feature;
  }

  if (distanceToWaterwayMeters <= maxDistanceMeters) {
    return feature;
  }

  return {
    ...feature,
    properties: {
      ...feature.properties,
      operationalStatus: "disused",
      operationalStatusReason: "far_from_navigable_waterway",
    },
  };
}

export function classifyLocksWaterwayProximity(
  collection: LockFeatureCollection,
  waterways: WaterwayFeatureCollection,
  maxDistanceMeters = LOCK_MAX_WATERWAY_DISTANCE_METERS,
): LockFeatureCollection {
  const index = buildWaterwaySegmentIndex(waterways);

  return {
    type: "FeatureCollection",
    features: collection.features.map((feature) => {
      if (feature.geometry.type !== "Point") {
        return feature;
      }

      const distance = getPointDistanceToWaterwayMeters(
        feature.geometry.coordinates,
        index,
        maxDistanceMeters,
      );

      return applyWaterwayProximityStatus(feature, distance, maxDistanceMeters);
    }),
  };
}
