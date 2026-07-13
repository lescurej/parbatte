import type { WaterwayFeature, WaterwayFeatureCollection } from "../../../src/types/geo";
import { isNavigableWaterway } from "../../../src/utils/isNavigableWaterway";
import type { FranceTile } from "../core/franceTiles";
import {
  buildTileBbox,
  OVERPASS_REQUEST_DELAY_MS,
  queryOverpass,
  wait,
} from "./overpassClient";

type OsmWay = {
  type: "way";
  id: number;
  tags?: Record<string, string>;
  geometry?: Array<{ lon: number; lat: number }>;
};

type WaterwayScope = "canal" | "river-canal";

function buildTileQuery(tile: FranceTile, scope: WaterwayScope): string {
  const bbox = buildTileBbox(tile);
  const selector =
    scope === "canal"
      ? `way["waterway"="canal"](${bbox});`
      : `way["waterway"~"^(river|canal)$"](${bbox});`;

  return `
    [out:json][timeout:90];
    (
      ${selector}
    );
    out body geom;
  `;
}

function toFeature(element: OsmWay): WaterwayFeature | null {
  const tags = element.tags || {};

  if (!isNavigableWaterway(tags)) {
    return null;
  }

  const coordinates =
    element.geometry
      ?.map(({ lon, lat }) => [lon, lat])
      .filter(([lon, lat]) => Number.isFinite(lon) && Number.isFinite(lat)) || [];

  if (coordinates.length <= 1) {
    return null;
  }

  return {
    type: "Feature",
    id: `way/${element.id}`,
    properties: {
      id: element.id,
      type: "way",
      tags,
    },
    geometry: {
      type: "LineString",
      coordinates,
    },
  };
}

async function fetchOsmWaterwaysForTile(tile: FranceTile, scope: WaterwayScope): Promise<WaterwayFeature[]> {
  const payload = await queryOverpass<OsmWay>(tile.id, buildTileQuery(tile, scope));

  return (payload.elements || [])
    .filter((element) => element.type === "way")
    .map(toFeature)
    .filter((feature): feature is WaterwayFeature => feature !== null);
}

async function fetchAllOsmWaterwaysForScope(
  tiles: FranceTile[],
  scope: WaterwayScope,
  label: string,
): Promise<WaterwayFeatureCollection> {
  const featuresById = new Map<string, WaterwayFeature>();

  for (const tile of tiles) {
    const tileFeatures = await fetchOsmWaterwaysForTile(tile, scope);

    for (const feature of tileFeatures) {
      featuresById.set(String(feature.id), feature);
    }

    console.log(`Fetched ${tileFeatures.length} ${label} from ${tile.id}`);
    await wait(OVERPASS_REQUEST_DELAY_MS);
  }

  return {
    type: "FeatureCollection",
    features: [...featuresById.values()],
  };
}

export async function fetchAllOsmWaterways(tiles: FranceTile[]): Promise<WaterwayFeatureCollection> {
  return fetchAllOsmWaterwaysForScope(tiles, "river-canal", "waterways");
}
