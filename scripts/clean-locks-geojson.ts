import { readFile, writeFile } from "node:fs/promises";
import type { LockFeatureCollection } from "../src/types/lock";
import { cleanLockFeatures } from "./lib/locks/cleanLocks";
import { locksFranceFile } from "./lib/core/dataPaths";

async function main(): Promise<void> {
  const collection = JSON.parse(await readFile(locksFranceFile, "utf8")) as LockFeatureCollection;
  const cleaned = cleanLockFeatures(collection.features);

  await writeFile(
    locksFranceFile,
    `${JSON.stringify({ ...collection, features: cleaned }, null, 2)}\n`,
    "utf8",
  );

  console.log(`Cleaned ${collection.features.length} locks down to ${cleaned.length} entries in ${locksFranceFile}`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown clean error";
  console.error(message);
  process.exit(1);
});
