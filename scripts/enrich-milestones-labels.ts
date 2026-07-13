import { readFile } from "node:fs/promises";
import type { MilestoneFeatureCollection } from "../src/types/milestone";
import {
  countMilestonesBySource,
  formatMilestoneStats,
  writeMilestoneArtifacts,
} from "./lib/milestones/buildMilestoneArtifacts";
import { enrichMilestoneLabels } from "./lib/milestones/enrichMilestoneLabels";
import { loadWaterwaysForMilestones } from "./lib/milestones/loadWaterwaysForMilestones";
import {
  generatedDataDirectory,
  milestonesFranceFile,
  publicDataDirectory,
  waterwaysFranceFile,
  waterwaysTilesDirectory,
} from "./lib/core/dataPaths";

async function main(): Promise<void> {
  const raw = await readFile(milestonesFranceFile, "utf8");
  const collection = JSON.parse(raw) as MilestoneFeatureCollection;
  const waterways = await loadWaterwaysForMilestones(waterwaysFranceFile, waterwaysTilesDirectory);
  const features = enrichMilestoneLabels(collection.features, waterways);
  const enrichedCollection = {
    type: "FeatureCollection" as const,
    features,
  };

  await writeMilestoneArtifacts(enrichedCollection, publicDataDirectory, generatedDataDirectory);

  console.log(`Enriched ${features.length} milestone labels`);
  console.log(formatMilestoneStats(countMilestonesBySource(enrichedCollection)));
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown enrich error";
  console.error(message);
  process.exit(1);
});
