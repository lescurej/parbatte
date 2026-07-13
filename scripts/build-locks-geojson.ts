import { enrichLocksWithContacts } from "./lib/locks/enrichLockContacts";
import {
  countOperationalStatuses,
  formatOperationalStatusStats,
} from "./lib/locks/classifyOperationalStatus";
import { classifyLocksWaterwayProximity } from "./lib/locks/classifyLocksWaterwayProximity";
import { fetchEurisLocks } from "./lib/euris/eurisLocks";
import { getLockContacts } from "./lib/vnf/getLockContacts";
import { getFranceTiles } from "./lib/core/franceTiles";
import { mergeLocks } from "./lib/locks/mergeLocks";
import { loadWaterwaysForMilestones } from "./lib/milestones/loadWaterwaysForMilestones";
import { fetchAllOsmLocks } from "./lib/overpass/overpassLocks";
import { writeLockArtifacts } from "./lib/locks/buildLockArtifacts";
import {
  locksFranceFile,
  publicDataDirectory,
  waterwaysFranceFile,
  waterwaysTilesDirectory,
} from "./lib/core/dataPaths";
import { writeJsonFile } from "./lib/core/writeJsonFile";

const refreshVnfContacts = process.argv.includes("--refresh-vnf");

async function main(): Promise<void> {
  const updatedAt = new Date().toISOString();
  const tiles = getFranceTiles();

  console.log(`Building locks dataset from ${tiles.length} France tiles...`);

  const [osmLocks, eurisCollection, lockContacts] = await Promise.all([
    fetchAllOsmLocks(tiles),
    fetchEurisLocks(updatedAt).catch((error: unknown) => {
      const message = error instanceof Error ? error.message : "Unknown EuRIS error";
      console.warn(`EuRIS fetch skipped: ${message}`);
      return { type: "FeatureCollection" as const, features: [] };
    }),
    getLockContacts({ refreshVnf: refreshVnfContacts }),
  ]);

  const merged = mergeLocks(osmLocks, eurisCollection, updatedAt);
  const { collection: enrichedCollection, stats } = enrichLocksWithContacts(merged, lockContacts);
  const waterways = await loadWaterwaysForMilestones(waterwaysFranceFile, waterwaysTilesDirectory);
  const collection = classifyLocksWaterwayProximity(enrichedCollection, waterways);
  const operationalStats = countOperationalStatuses(collection.features);

  await writeJsonFile(locksFranceFile, collection, { pretty: false });
  await writeLockArtifacts(collection, publicDataDirectory);

  console.log(`Wrote ${collection.features.length} locks to ${locksFranceFile}`);
  console.log(
    `Contacts: ${stats.matched} matched · ${stats.withPhone} with phone · ${stats.withDirectPhone} direct · ${stats.withVhf} with VHF`,
  );
  console.log(formatOperationalStatusStats(operationalStats));
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown build error";
  console.error(message);
  process.exit(1);
});
