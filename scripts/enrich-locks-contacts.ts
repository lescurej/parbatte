import { readFile } from "node:fs/promises";
import type { LockFeatureCollection } from "../src/types/lock";
import { enrichLocksWithContacts } from "./lib/locks/enrichLockContacts";
import {
  applyOperationalStatus,
  countOperationalStatuses,
  formatOperationalStatusStats,
} from "./lib/locks/classifyOperationalStatus";
import { classifyLocksWaterwayProximity } from "./lib/locks/classifyLocksWaterwayProximity";
import { deduplicateGenericLockGates } from "./lib/locks/deduplicateLocks";
import { getLockContacts } from "./lib/vnf/getLockContacts";
import { loadWaterwaysForMilestones } from "./lib/milestones/loadWaterwaysForMilestones";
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
  const [rawLocks, lockContacts] = await Promise.all([
    readFile(locksFranceFile, "utf8").then((content) => JSON.parse(content) as LockFeatureCollection),
    getLockContacts({ refreshVnf: refreshVnfContacts }),
  ]);

  const { collection, stats } = enrichLocksWithContacts(rawLocks, lockContacts);
  const classifiedFeatures = deduplicateGenericLockGates(
    collection.features.map((feature) => {
      if (feature.geometry.type !== "Point") {
        return feature;
      }

      return applyOperationalStatus(feature);
    }),
  );
  const waterways = await loadWaterwaysForMilestones(waterwaysFranceFile, waterwaysTilesDirectory);
  const classified = classifyLocksWaterwayProximity(
    {
      type: "FeatureCollection",
      features: classifiedFeatures,
    },
    waterways,
  );

  await writeJsonFile(locksFranceFile, classified, { pretty: false });
  await writeLockArtifacts(classified, publicDataDirectory);

  const operationalStats = countOperationalStatuses(classified.features);
  console.log(`Updated ${locksFranceFile}`);
  console.log(
    `Contacts: ${stats.matched} matched · ${stats.withPhone} with phone · ${stats.withDirectPhone} direct · ${stats.withVhf} with VHF`,
  );
  console.log(formatOperationalStatusStats(operationalStats));
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown enrich error";
  console.error(message);
  process.exit(1);
});
