import { readFile } from "node:fs/promises";
import type { FacilityFeatureCollection } from "../src/types/facility";
import { writeFacilityArtifacts } from "./lib/facilities/buildFacilityArtifacts";
import { filterBridgesNearWaterways } from "./lib/facilities/filterBridgesNearWaterways";
import { isRelevantBridgeFeature } from "./lib/facilities/isNavigationBridge";
import { countFacilityTypes, formatFacilityStats } from "./lib/facilities/mergeFacilities";
import {
  facilitiesFranceFile,
  facilitiesNavigationFile,
  publicDataDirectory,
  waterwaysFranceFile,
  waterwaysTilesDirectory,
} from "./lib/core/dataPaths";
import { loadWaterwaysForMilestones } from "./lib/milestones/loadWaterwaysForMilestones";
import { writeJsonFile } from "./lib/core/writeJsonFile";

const MAP_FACILITY_TYPES = new Set(["terminal", "berth", "marina", "mooring", "halt", "bridge"]);

async function main(): Promise<void> {
  const collection = JSON.parse(
    await readFile(facilitiesFranceFile, "utf8"),
  ) as FacilityFeatureCollection;
  const waterways = await loadWaterwaysForMilestones(
    waterwaysFranceFile,
    waterwaysTilesDirectory,
  );

  const bridgeFeatures = collection.features.filter(
    (feature) =>
      feature.properties.facilityType === "bridge" &&
      feature.geometry.type === "Point" &&
      isRelevantBridgeFeature(feature.properties.category, feature.properties.waterway),
  ) as Extract<(typeof collection.features)[number], { geometry: { type: "Point" } }>[];
  const filteredBridges = filterBridgesNearWaterways(bridgeFeatures, waterways);
  const nonBridgeFeatures = collection.features.filter(
    (feature) => feature.properties.facilityType !== "bridge",
  );

  const nextCollection: FacilityFeatureCollection = {
    type: "FeatureCollection",
    features: [...nonBridgeFeatures, ...filteredBridges].sort((left, right) =>
      left.properties.name.localeCompare(right.properties.name),
    ),
  };

  const navigationCollection: FacilityFeatureCollection = {
    type: "FeatureCollection",
    features: nextCollection.features.filter((feature) =>
      MAP_FACILITY_TYPES.has(feature.properties.facilityType),
    ),
  };

  await writeJsonFile(facilitiesFranceFile, nextCollection);
  await writeJsonFile(facilitiesNavigationFile, navigationCollection);
  await writeFacilityArtifacts(navigationCollection, publicDataDirectory);

  console.log(
    `Kept ${filteredBridges.length} of ${bridgeFeatures.length} canal-relevant bridges`,
  );
  console.log(formatFacilityStats(countFacilityTypes(navigationCollection)));
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown refilter error";
  console.error(message);
  process.exit(1);
});
