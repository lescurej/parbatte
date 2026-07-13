import { fetchEurisBerths } from "./lib/euris/fetchEurisBerths";
import { fetchEurisTerminals } from "./lib/euris/fetchEurisTerminals";
import { getVnfFacilities } from "./lib/vnf/fetchVnfFacilities";
import { getFranceTiles } from "./lib/core/franceTiles";
import {
  countFacilityTypes,
  formatFacilityStats,
  mergeFacilities,
} from "./lib/facilities/mergeFacilities";
import { fetchAllOsmFacilities, osmFacilityToFeature } from "./lib/overpass/overpassFacilities";
import { fetchAllOsmBridges, osmBridgeToFeature } from "./lib/overpass/overpassBridges";
import { writeFacilityArtifacts } from "./lib/facilities/buildFacilityArtifacts";
import { replaceBridgesInCollection } from "./lib/facilities/buildFacilitiesCollection";
import {
  facilitiesFranceFile,
  facilitiesNavigationFile,
  publicDataDirectory,
} from "./lib/core/dataPaths";
import { writeJsonFile } from "./lib/core/writeJsonFile";

const MAP_FACILITY_TYPES = new Set(["terminal", "berth", "marina", "mooring", "halt", "bridge"]);
const refreshVnf = process.argv.includes("--refresh-vnf");

async function main(): Promise<void> {
  const updatedAt = new Date().toISOString();
  const tiles = getFranceTiles();

  console.log(`Building facilities dataset from ${tiles.length} France tiles...`);

  const [terminals, berths, osmFacilities, osmBridges, vnfRecords] = await Promise.all([
    fetchEurisTerminals(updatedAt),
    fetchEurisBerths(updatedAt),
    fetchAllOsmFacilities(tiles),
    fetchAllOsmBridges(tiles),
    getVnfFacilities({ refresh: refreshVnf }),
  ]);

  const merged = mergeFacilities({
    terminals,
    berths,
    osmFacilities,
    osmBridges,
    osmToFeature: (raw) => osmFacilityToFeature(raw, updatedAt),
    osmBridgeToFeature: (raw) => osmBridgeToFeature(raw, updatedAt),
    vnfRecords,
    updatedAt,
  });

  const collection = await replaceBridgesInCollection(merged, osmBridges, updatedAt);

  const navigationCollection = {
    type: "FeatureCollection" as const,
    features: collection.features.filter((feature) =>
      MAP_FACILITY_TYPES.has(feature.properties.facilityType),
    ),
  };

  await writeJsonFile(facilitiesFranceFile, collection);
  await writeJsonFile(facilitiesNavigationFile, navigationCollection);
  await writeFacilityArtifacts(navigationCollection, publicDataDirectory);

  const stats = countFacilityTypes(collection);
  const navigationStats = countFacilityTypes(navigationCollection);
  console.log(`Wrote ${collection.features.length} facilities to ${facilitiesFranceFile}`);
  console.log(
    `Wrote ${navigationCollection.features.length} navigation facilities to ${facilitiesNavigationFile}`,
  );
  console.log(formatFacilityStats(stats));
  console.log(`Map layer: ${formatFacilityStats(navigationStats)}`);
  console.log(`VNF PDF records parsed: ${vnfRecords.length}`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown build error";
  console.error(message);
  process.exit(1);
});
