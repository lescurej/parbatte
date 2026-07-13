import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { WaterwayFeature, WaterwayFeatureCollection } from "../src/types/geo";
import { clipLineStringToBounds } from "../src/utils/geometryTiles";
import { getFranceTiles } from "./lib/core/franceTiles";
import { publicDataDirectory, waterwaysFranceFile } from "./lib/core/dataPaths";
import { simplifyLineString } from "./lib/core/simplifyLineString";
import { writeJsonFile } from "./lib/core/writeJsonFile";

const outputDirectory = path.join(publicDataDirectory, "waterways-tiles");

const OVERVIEW_TOLERANCE = 0.001;
const DETAIL_TOLERANCE = 0.00025;

function toDisplayFeature(
  feature: WaterwayFeature,
  coordinates: Array<[number, number]>,
  includeFullTags: boolean,
  id: string,
): WaterwayFeature {
  const tags = feature.properties.tags || {};

  return {
    type: "Feature",
    id,
    properties: {
      id: feature.properties.id,
      type: feature.properties.type,
      tags: includeFullTags
        ? tags
        : {
            waterway: tags.waterway || "",
            name: tags.name || "",
          },
    },
    geometry: {
      type: "LineString",
      coordinates,
    },
  };
}

async function main(): Promise<void> {
  const tiles = getFranceTiles();
  const source = JSON.parse(await readFile(waterwaysFranceFile, "utf8")) as WaterwayFeatureCollection;

  const overviewByTile = new Map(tiles.map((tile) => [tile.id, [] as WaterwayFeature[]]));
  const detailByTile = new Map(tiles.map((tile) => [tile.id, [] as WaterwayFeature[]]));

  for (const feature of source.features) {
    if (feature.geometry.type !== "LineString" || feature.geometry.coordinates.length <= 1) {
      continue;
    }

    const overviewCoordinates = simplifyLineString(
      feature.geometry.coordinates as Array<[number, number]>,
      OVERVIEW_TOLERANCE,
    );
    const detailCoordinates = simplifyLineString(
      feature.geometry.coordinates as Array<[number, number]>,
      DETAIL_TOLERANCE,
    );
    for (const tile of tiles) {
      const overviewFragments = clipLineStringToBounds(overviewCoordinates, tile);
      const detailFragments = clipLineStringToBounds(detailCoordinates, tile);

      overviewFragments.forEach((coordinates, index) => {
        overviewByTile
          .get(tile.id)
          ?.push(
            toDisplayFeature(
              feature,
              coordinates as Array<[number, number]>,
              false,
              `${String(feature.id)}:${tile.id}:${index}`,
            ),
          );
      });

      detailFragments.forEach((coordinates, index) => {
        detailByTile
          .get(tile.id)
          ?.push(
            toDisplayFeature(
              feature,
              coordinates as Array<[number, number]>,
              false,
              `${String(feature.id)}:${tile.id}:${index}`,
            ),
          );
      });
    }
  }

  await mkdir(path.join(outputDirectory, "overview"), { recursive: true });
  await mkdir(path.join(outputDirectory, "detail"), { recursive: true });

  for (const tile of tiles) {
    const overviewCollection: WaterwayFeatureCollection = {
      type: "FeatureCollection",
      features: overviewByTile.get(tile.id) || [],
    };
    const detailCollection: WaterwayFeatureCollection = {
      type: "FeatureCollection",
      features: detailByTile.get(tile.id) || [],
    };

    await writeJsonFile(
      path.join(outputDirectory, "overview", `${tile.id}.geojson`),
      overviewCollection,
      { pretty: false },
    );
    await writeJsonFile(
      path.join(outputDirectory, "detail", `${tile.id}.geojson`),
      detailCollection,
      { pretty: false },
    );

    console.log(
      `Wrote ${tile.id}: ${overviewCollection.features.length} overview, ${detailCollection.features.length} detail features`,
    );
  }

  await writeJsonFile(
    path.join(outputDirectory, "index.json"),
    { overviewTolerance: OVERVIEW_TOLERANCE, detailTolerance: DETAIL_TOLERANCE, tiles },
  );

  console.log(`Wrote waterways tiles to ${outputDirectory}`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown build error";
  console.error(message);
  process.exit(1);
});
