import { readFile } from "node:fs/promises";
import type { LockFeatureCollection } from "../src/types/lock";
import {
  applyOperationalStatus,
  countOperationalStatuses,
  formatOperationalStatusStats,
} from "./lib/locks/classifyOperationalStatus";
import { classifyLocksWaterwayProximity } from "./lib/locks/classifyLocksWaterwayProximity";
import { getFranceTiles } from "./lib/core/franceTiles";
import { fetchAllOsmLocks } from "./lib/overpass/overpassLocks";
import { writeLockArtifacts } from "./lib/locks/buildLockArtifacts";
import { loadWaterwaysForMilestones } from "./lib/milestones/loadWaterwaysForMilestones";
import {
  locksFranceFile,
  publicDataDirectory,
  waterwaysFranceFile,
  waterwaysTilesDirectory,
} from "./lib/core/dataPaths";
import { writeJsonFile } from "./lib/core/writeJsonFile";

const refreshOsmTags = process.argv.includes("--refresh-osm");

async function main(): Promise<void> {
  const rawLocks = await readFile(locksFranceFile, "utf8").then(
    (content) => JSON.parse(content) as LockFeatureCollection,
  );

  const tagById = new Map<string, Record<string, string>>();

  if (refreshOsmTags) {
    const tiles = getFranceTiles();
    console.log(`Refreshing OSM tags from ${tiles.length} tiles...`);
    const osmLocks = await fetchAllOsmLocks(tiles);

    for (const lock of osmLocks) {
      tagById.set(lock.id, lock.tags);
    }
  }

  const taggedCollection: LockFeatureCollection = {
    type: "FeatureCollection",
    features: rawLocks.features.map((feature) => {
      if (feature.geometry.type !== "Point") {
        return feature;
      }

      const tags = tagById.get(feature.properties.id);
      return applyOperationalStatus(feature, tags);
    }),
  };

  const waterways = await loadWaterwaysForMilestones(waterwaysFranceFile, waterwaysTilesDirectory);
  const collection = classifyLocksWaterwayProximity(taggedCollection, waterways);

  await writeJsonFile(locksFranceFile, collection, { pretty: false });
  await writeLockArtifacts(collection, publicDataDirectory);

  const stats = countOperationalStatuses(collection.features);
  console.log(`Updated ${locksFranceFile}`);
  console.log(formatOperationalStatusStats(stats));
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown classify error";
  console.error(message);
  process.exit(1);
});
