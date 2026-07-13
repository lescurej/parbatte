import { readFile } from "node:fs/promises";
import type { FacilityFeatureCollection } from "../src/types/facility";
import { writeFacilityArtifacts } from "./lib/facilities/buildFacilityArtifacts";
import { facilitiesNavigationFile, publicDataDirectory } from "./lib/core/dataPaths";

async function main(): Promise<void> {
  const collection = JSON.parse(
    await readFile(facilitiesNavigationFile, "utf8"),
  ) as FacilityFeatureCollection;

  await writeFacilityArtifacts(collection, publicDataDirectory);
  console.log(`Wrote facility tiles and search index to ${publicDataDirectory}`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown build error";
  console.error(message);
  process.exit(1);
});
