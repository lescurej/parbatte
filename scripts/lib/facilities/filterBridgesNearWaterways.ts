import type { FacilityPointFeature } from "../../../src/types/facility";
import type { WaterwayFeatureCollection } from "../../../src/types/geo";
import {
  buildWaterwaySegmentIndex,
  getPointDistanceToWaterwayMeters,
} from "../core/waterwayProximity";
import { isRelevantBridgeFeature } from "./isNavigationBridge";

export const BRIDGE_MAX_WATERWAY_DISTANCE_METERS = 45;

export function filterBridgesNearWaterways(
  bridges: FacilityPointFeature[],
  waterways: WaterwayFeatureCollection,
  maxDistanceMeters = BRIDGE_MAX_WATERWAY_DISTANCE_METERS,
): FacilityPointFeature[] {
  const index = buildWaterwaySegmentIndex(waterways);

  return bridges.filter((bridge) => {
    if (bridge.geometry.type !== "Point") {
      return false;
    }

    if (
      !isRelevantBridgeFeature(bridge.properties.category, bridge.properties.waterway)
    ) {
      return false;
    }

    return (
      getPointDistanceToWaterwayMeters(bridge.geometry.coordinates, index, maxDistanceMeters) <=
      maxDistanceMeters
    );
  });
}
