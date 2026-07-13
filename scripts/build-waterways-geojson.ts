import { getFranceTiles } from "./lib/core/franceTiles";
import { waterwaysFranceFile } from "./lib/core/dataPaths";
import { fetchAllOsmWaterways } from "./lib/overpass/overpassWaterways";
import { writeJsonFile } from "./lib/core/writeJsonFile";

async function main(): Promise<void> {
  const tiles = getFranceTiles();

  console.log(`Building navigable waterways dataset from ${tiles.length} France tiles...`);

  const collection = await fetchAllOsmWaterways(tiles);

  await writeJsonFile(waterwaysFranceFile, collection);

  console.log(`Wrote ${collection.features.length} navigable waterways to ${waterwaysFranceFile}`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown build error";
  console.error(message);
  process.exit(1);
});
