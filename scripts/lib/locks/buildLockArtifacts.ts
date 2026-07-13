import { mkdir } from "node:fs/promises";
import path from "node:path";
import type { LockFeature, LockFeatureCollection, LockProperties } from "../../../src/types/lock";
import { isPositionInBounds } from "../../../src/utils/geometryTiles";
import { isLockVisibleOnMap } from "../../../src/utils/operationalStatus";
import { normalizeLockCollection } from "../../../src/utils/normalizeLocks";
import { getFranceTiles } from "../core/franceTiles";
import { writeJsonFile } from "../core/writeJsonFile";

function getMapTileProperties(properties: LockProperties): LockProperties {
  return {
    id: properties.id,
    name: properties.name,
    waterway: properties.waterway,
    operationalStatus: properties.operationalStatus,
    vhfChannel: properties.vhfChannel,
    phone: properties.phone,
    pccName: properties.pccName,
    source: properties.source,
    dataQuality: properties.dataQuality,
    updatedAt: properties.updatedAt,
  };
}

function getTileFeatures(collection: LockFeatureCollection): Map<string, LockFeature[]> {
  const tiles = getFranceTiles();
  const featuresByTile = new Map(tiles.map((tile) => [tile.id, [] as LockFeature[]]));

  for (const feature of collection.features) {
    if (feature.geometry.type !== "Point") {
      continue;
    }

    if (!isLockVisibleOnMap(feature.properties.operationalStatus)) {
      continue;
    }

    const coordinates = feature.geometry.coordinates;
    const tile = tiles.find((candidate) => isPositionInBounds(coordinates, candidate));

    if (tile) {
      featuresByTile.get(tile.id)?.push({
        type: "Feature",
        id: feature.id ?? feature.properties.id,
        geometry: feature.geometry,
        properties: getMapTileProperties(feature.properties),
      });
    }
  }

  return featuresByTile;
}

export async function writeLockArtifacts(
  collection: LockFeatureCollection,
  publicDataDirectory: string,
): Promise<void> {
  const normalized = normalizeLockCollection(collection);
  const navigableLocks = {
    type: "FeatureCollection" as const,
    features: normalized.features.filter((feature) =>
      isLockVisibleOnMap(feature.properties.operationalStatus),
    ),
  };
  const tileDirectory = path.join(publicDataDirectory, "locks-tiles");
  const featuresByTile = getTileFeatures(navigableLocks);

  await mkdir(tileDirectory, { recursive: true });

  await Promise.all([
    ...[...featuresByTile].map(([tileId, features]) =>
      writeJsonFile(
        path.join(tileDirectory, `${tileId}.geojson`),
        { type: "FeatureCollection", features },
        { pretty: false },
      ),
    ),
    writeJsonFile(path.join(publicDataDirectory, "locks-search.geojson"), navigableLocks, {
      pretty: false,
    }),
  ]);
}
