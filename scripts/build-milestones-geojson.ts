import { computeWaterwayMilestones } from "./lib/milestones/computeWaterwayMilestones";
import {
  countMilestonesBySource,
  formatMilestoneStats,
  writeMilestoneArtifacts,
} from "./lib/milestones/buildMilestoneArtifacts";
import { deduplicateMilestones } from "./lib/milestones/deduplicateMilestones";
import { enrichMilestoneLabels } from "./lib/milestones/enrichMilestoneLabels";
import { fetchAllVnfMilestones } from "./lib/vnf/fetchVnfMilestones";
import { getFranceTiles } from "./lib/core/franceTiles";
import { loadWaterwaysForMilestones } from "./lib/milestones/loadWaterwaysForMilestones";
import { fetchAllOsmMilestones } from "./lib/overpass/overpassMilestones";
import {
  generatedDataDirectory,
  publicDataDirectory,
  waterwaysFranceFile,
  waterwaysTilesDirectory,
} from "./lib/core/dataPaths";

const tileArgIndex = process.argv.indexOf("--tile");
const selectedTileId = tileArgIndex >= 0 ? process.argv[tileArgIndex + 1] : null;
const skipOsm = process.argv.includes("--skip-osm");
const skipVnf = process.argv.includes("--skip-vnf");
const officialOnly = process.argv.includes("--official-only");

async function main(): Promise<void> {
  const updatedAt = new Date().toISOString();
  const tiles = getFranceTiles().filter((tile) => !selectedTileId || tile.id === selectedTileId);

  if (tiles.length === 0) {
    throw new Error(`Unknown tile "${selectedTileId}".`);
  }

  console.log(`Building milestones from ${tiles.length} France tile(s)...`);

  const osmMilestones = skipOsm ? [] : await fetchAllOsmMilestones(tiles, updatedAt);
  const vnfMilestones = skipVnf ? [] : await fetchAllVnfMilestones(updatedAt);
  const waterways = officialOnly
    ? { type: "FeatureCollection" as const, features: [] }
    : await loadWaterwaysForMilestones(waterwaysFranceFile, waterwaysTilesDirectory);
  const officialMilestones = [...osmMilestones, ...vnfMilestones];
  const computedMilestones = officialOnly
    ? []
    : computeWaterwayMilestones(waterways, officialMilestones, updatedAt);

  const rawFeatures = [...osmMilestones, ...vnfMilestones, ...computedMilestones];
  const dedupedFeatures = deduplicateMilestones(rawFeatures);
  const features =
    waterways.features.length > 0
      ? enrichMilestoneLabels(dedupedFeatures, waterways)
      : dedupedFeatures;

  const collection = {
    type: "FeatureCollection" as const,
    features,
  };

  await writeMilestoneArtifacts(collection, publicDataDirectory, generatedDataDirectory);

  const stats = countMilestonesBySource(collection);
  console.log(
    `Deduplicated ${rawFeatures.length - features.length} nearby milestone duplicates`,
  );
  console.log(`Wrote ${collection.features.length} milestones to ${generatedDataDirectory}`);
  console.log(formatMilestoneStats(stats));
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown build error";
  console.error(message);
  process.exit(1);
});
