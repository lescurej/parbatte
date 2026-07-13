import { readFile } from "node:fs/promises";
import type { LockFeatureCollection } from "../src/types/lock";
import { writeLockArtifacts } from "./lib/locks/buildLockArtifacts";
import { locksFranceFile, publicDataDirectory } from "./lib/core/dataPaths";

async function main(): Promise<void> {
  const collection = JSON.parse(await readFile(locksFranceFile, "utf8")) as LockFeatureCollection;

  await writeLockArtifacts(collection, publicDataDirectory);
  console.log(`Wrote lock tiles and search index to ${publicDataDirectory}`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown build error";
  console.error(message);
  process.exit(1);
});
