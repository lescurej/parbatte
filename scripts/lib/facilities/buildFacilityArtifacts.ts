import { mkdir } from "node:fs/promises";
import path from "node:path";
import type { Position } from "geojson";
import type {
  FacilityFeature,
  FacilityFeatureCollection,
  FacilityPointFeature,
} from "../../../src/types/facility";
import { SEARCHABLE_FACILITY_TYPES } from "../../../src/utils/facilitySearch";
import {
  clipLineStringToBounds,
  isPositionInBounds,
} from "../../../src/utils/geometryTiles";
import { getFranceTiles } from "../core/franceTiles";
import { writeJsonFile } from "../core/writeJsonFile";

function getSearchFeature(feature: FacilityFeature): FacilityPointFeature {
  const coordinates =
    feature.geometry.type === "Point"
      ? feature.geometry.coordinates
      : feature.geometry.coordinates[Math.floor(feature.geometry.coordinates.length / 2)];

  return {
    type: "Feature",
    id: feature.id,
    properties: feature.properties,
    geometry: {
      type: "Point",
      coordinates,
    },
  };
}

function getTileFeatures(
  collection: FacilityFeatureCollection,
): Map<string, FacilityFeature[]> {
  const tiles = getFranceTiles();
  const featuresByTile = new Map(tiles.map((tile) => [tile.id, [] as FacilityFeature[]]));

  for (const rawFeature of collection.features) {
    const feature = rawFeature as FacilityFeature;

    if (feature.geometry.type === "Point") {
      const coordinates = feature.geometry.coordinates;
      const tile = tiles.find((candidate) => isPositionInBounds(coordinates, candidate));

      if (tile) {
        featuresByTile.get(tile.id)?.push(feature);
      }
      continue;
    }

    for (const tile of tiles) {
      const fragments = clipLineStringToBounds(
        feature.geometry.coordinates as Position[],
        tile,
      );

      fragments.forEach((coordinates, index) => {
        featuresByTile.get(tile.id)?.push({
          ...feature,
          id: `${String(feature.id ?? feature.properties.id)}:${tile.id}:${index}`,
          geometry: {
            type: "LineString",
            coordinates,
          },
        });
      });
    }
  }

  return featuresByTile;
}

export async function writeFacilityArtifacts(
  collection: FacilityFeatureCollection,
  publicDataDirectory: string,
): Promise<void> {
  const tileDirectory = path.join(publicDataDirectory, "facilities-tiles");
  const featuresByTile = getTileFeatures(collection);
  const searchCollection: FacilityFeatureCollection = {
    type: "FeatureCollection",
    features: collection.features
      .filter((feature) => SEARCHABLE_FACILITY_TYPES.has(feature.properties.facilityType))
      .map((feature) => getSearchFeature(feature as FacilityFeature)),
  };

  await mkdir(tileDirectory, { recursive: true });

  await Promise.all([
    ...[...featuresByTile].map(([tileId, features]) =>
      writeJsonFile(
        path.join(tileDirectory, `${tileId}.geojson`),
        { type: "FeatureCollection", features },
        { pretty: false },
      ),
    ),
    writeJsonFile(
      path.join(publicDataDirectory, "facilities-search.geojson"),
      searchCollection,
      { pretty: false },
    ),
  ]);
}
