import type { FacilityFeatureCollection } from "../../../src/types/facility";
import { filterBridgesNearWaterways } from "./filterBridgesNearWaterways";
import { loadWaterwaysForMilestones } from "../milestones/loadWaterwaysForMilestones";
import { deduplicatePointFacilities } from "./mergeFacilities";
import type { RawOsmBridge } from "../overpass/overpassBridges";
import { osmBridgeToFeature } from "../overpass/overpassBridges";
import {
  waterwaysFranceFile,
  waterwaysTilesDirectory,
} from "../core/dataPaths";

export async function replaceBridgesInCollection(
  collection: FacilityFeatureCollection,
  osmBridges: RawOsmBridge[],
  updatedAt: string,
): Promise<FacilityFeatureCollection> {
  const waterways = await loadWaterwaysForMilestones(
    waterwaysFranceFile,
    waterwaysTilesDirectory,
  );

  const dedupedBridges = deduplicatePointFacilities(
    osmBridges.map((raw) => osmBridgeToFeature(raw, updatedAt)),
    { facilityType: "bridge", maxDistanceMeters: 150 },
  );
  const bridgeFeatures = filterBridgesNearWaterways(dedupedBridges, waterways);

  console.log(
    `Kept ${bridgeFeatures.length} of ${dedupedBridges.length} bridges within navigable waterways`,
  );

  const nonBridgeFeatures = collection.features.filter(
    (feature) => feature.properties.facilityType !== "bridge",
  );

  return {
    type: "FeatureCollection",
    features: [...nonBridgeFeatures, ...bridgeFeatures].sort((left, right) =>
      left.properties.name.localeCompare(right.properties.name),
    ),
  };
}
