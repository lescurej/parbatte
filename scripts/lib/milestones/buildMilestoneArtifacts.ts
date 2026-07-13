import { mkdir } from "node:fs/promises";
import path from "node:path";
import type { MilestoneFeature, MilestoneFeatureCollection } from "../../../src/types/milestone";
import { getFranceTiles } from "../core/franceTiles";
import { isPositionInBounds } from "../../../src/utils/geometryTiles";
import { writeJsonFile } from "../core/writeJsonFile";

function getTileFeatures(collection: MilestoneFeatureCollection): Map<string, MilestoneFeature[]> {
  const tiles = getFranceTiles();
  const featuresByTile = new Map(tiles.map((tile) => [tile.id, [] as MilestoneFeature[]]));

  for (const feature of collection.features) {
    const tile = tiles.find((candidate) =>
      isPositionInBounds(feature.geometry.coordinates, candidate),
    );

    if (tile) {
      featuresByTile.get(tile.id)?.push(feature);
    }
  }

  return featuresByTile;
}

export async function writeMilestoneArtifacts(
  collection: MilestoneFeatureCollection,
  publicDataDirectory: string,
  generatedDataDirectory: string,
): Promise<void> {
  const tileDirectory = path.join(publicDataDirectory, "milestones-tiles");
  const featuresByTile = getTileFeatures(collection);

  await mkdir(tileDirectory, { recursive: true });

  await Promise.all([
    writeJsonFile(path.join(generatedDataDirectory, "milestones-france.geojson"), collection, {
      pretty: true,
    }),
    ...[...featuresByTile].map(([tileId, features]) =>
      writeJsonFile(
        path.join(tileDirectory, `${tileId}.geojson`),
        { type: "FeatureCollection", features },
        { pretty: false },
      ),
    ),
  ]);
}

export function countMilestonesBySource(collection: MilestoneFeatureCollection): Record<string, number> {
  const counts: Record<string, number> = { osm: 0, vnf: 0, computed: 0 };

  for (const feature of collection.features) {
    counts[feature.properties.source] = (counts[feature.properties.source] || 0) + 1;
  }

  return counts;
}

export function formatMilestoneStats(counts: Record<string, number>): string {
  return Object.entries(counts)
    .map(([source, count]) => `${source}=${count}`)
    .join(", ");
}
