import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { WaterwayFeatureCollection } from "../../../src/types/geo";

export async function loadWaterwaysForMilestones(
  generatedFile: string,
  tilesDirectory: string,
): Promise<WaterwayFeatureCollection> {
  try {
    const raw = await readFile(generatedFile, "utf8");
    return JSON.parse(raw) as WaterwayFeatureCollection;
  } catch {
    console.log(`Missing ${generatedFile}, falling back to waterways tiles`);
  }

  const detailDirectory = path.join(tilesDirectory, "detail");
  const entries = await readdir(detailDirectory);
  const features = [];

  for (const entry of entries.filter((fileName) => fileName.endsWith(".geojson"))) {
    const raw = await readFile(path.join(detailDirectory, entry), "utf8");
    const collection = JSON.parse(raw) as WaterwayFeatureCollection;
    features.push(...collection.features);
  }

  const byId = new Map<string, (typeof features)[number]>();

  for (const feature of features) {
    const baseId = String(feature.id ?? feature.properties.id).split(":")[0];
    byId.set(baseId, feature);
  }

  return {
    type: "FeatureCollection",
    features: [...byId.values()],
  };
}
