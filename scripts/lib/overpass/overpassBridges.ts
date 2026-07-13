import type { FacilityPointFeature } from "../../../src/types/facility";
import { subdivideTile, type FranceTile } from "../core/franceTiles";
import { isNavigationBridge } from "../facilities/isNavigationBridge";
import { buildFacilityId, resolveBridgeName } from "../facilities/resolveFacilityName";
import {
  buildTileBbox,
  OVERPASS_REQUEST_DELAY_MS,
  queryOverpass,
  wait,
} from "./overpassClient";

type OsmElement = {
  type: "node" | "way";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

export type RawOsmBridge = {
  id: string;
  osmType: "node" | "way";
  osmId: number;
  name: string;
  lat: number;
  lon: number;
  tags: Record<string, string>;
};

function buildTileQuery(tile: FranceTile): string {
  const bbox = buildTileBbox(tile);

  return `
    [out:json][timeout:90];
    (
      node["seamark:type"="bridge"](${bbox});
      node["man_made"="bridge"]["waterway"](${bbox});
      way["man_made"="bridge"]["waterway"](${bbox});
      node["bridge"]["waterway"](${bbox});
      way["bridge"]["waterway"](${bbox});
      node["bridge"~"^(movable|lift|bascule|swing|drawbridge|aqueduct)$"]["waterway"](${bbox});
      way["bridge"~"^(movable|lift|bascule|swing|drawbridge|aqueduct)$"]["waterway"](${bbox});
      node["man_made"="bridge"]["seamark:type"](${bbox});
      way["man_made"="bridge"]["seamark:type"](${bbox});
    );
    out center;
  `;
}

function getBridgeName(tags: Record<string, string>): string {
  return resolveBridgeName(tags);
}

function parseMaxHeightMeters(tags: Record<string, string>): number | undefined {
  const raw =
    tags["maxheight:physical"] ||
    tags.maxheight ||
    tags["maxheight:legal"] ||
    tags["boat:clearance"] ||
    tags["seamark:bridge:height"];

  if (!raw) {
    return undefined;
  }

  const normalized = raw.replace(",", ".").replace(/[^\d.]/g, "");
  const value = Number.parseFloat(normalized);

  return Number.isFinite(value) ? value : undefined;
}

function toRawBridge(element: OsmElement): RawOsmBridge | null {
  const tags = element.tags || {};

  if (tags.bridge === "no" || !isNavigationBridge(tags)) {
    return null;
  }

  const lat = element.lat ?? element.center?.lat;
  const lon = element.lon ?? element.center?.lon;

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return null;
  }

  return {
    id: `osm/${element.type}/${element.id}`,
    osmType: element.type,
    osmId: element.id,
    name: getBridgeName(tags),
    lat: lat as number,
    lon: lon as number,
    tags,
  };
}

async function fetchOsmBridgesForTile(tile: FranceTile): Promise<RawOsmBridge[]> {
  const payload = await queryOverpass<OsmElement>(tile.id, buildTileQuery(tile));
  const byId = new Map<string, RawOsmBridge>();

  for (const element of payload.elements || []) {
    const bridge = toRawBridge(element);

    if (bridge) {
      byId.set(bridge.id, bridge);
    }
  }

  return [...byId.values()];
}

const MAX_SUBDIVIDE_DEPTH = 2;

async function fetchOsmBridgesForTileResilient(
  tile: FranceTile,
  depth = 0,
): Promise<RawOsmBridge[]> {
  try {
    return await fetchOsmBridgesForTile(tile);
  } catch (error: unknown) {
    if (depth >= MAX_SUBDIVIDE_DEPTH) {
      throw error;
    }

    const subTiles = subdivideTile(tile, 2, 2);
    const byId = new Map<string, RawOsmBridge>();

    for (const subTile of subTiles) {
      const subBridges = await fetchOsmBridgesForTileResilient(subTile, depth + 1);
      for (const bridge of subBridges) {
        byId.set(bridge.id, bridge);
      }
      console.log(`Fetched ${subBridges.length} bridges from ${subTile.id}`);
      await wait(OVERPASS_REQUEST_DELAY_MS);
    }

    return [...byId.values()];
  }
}

export async function fetchAllOsmBridges(tiles: FranceTile[]): Promise<RawOsmBridge[]> {
  const byId = new Map<string, RawOsmBridge>();

  for (const tile of tiles) {
    const tileBridges = await fetchOsmBridgesForTileResilient(tile);
    for (const bridge of tileBridges) {
      byId.set(bridge.id, bridge);
    }
    console.log(`Fetched ${tileBridges.length} bridges from ${tile.id}`);
    await wait(OVERPASS_REQUEST_DELAY_MS);
  }

  return [...byId.values()];
}

export function osmBridgeToFeature(raw: RawOsmBridge, updatedAt: string): FacilityPointFeature {
  const tags = raw.tags;
  const bridgeType = tags.bridge || tags.man_made || tags["seamark:type"] || "bridge";
  const featureId = buildFacilityId(raw.id, "bridge");

  return {
    type: "Feature",
    id: featureId,
    geometry: {
      type: "Point",
      coordinates: [raw.lon, raw.lat],
    },
    properties: {
      id: featureId,
      name: raw.name,
      facilityType: "bridge",
      waterway: tags.waterway || tags.canal,
      category: bridgeType,
      maxHeightM: parseMaxHeightMeters(tags),
      remark: tags["seamark:bridge:category"] || tags.material,
      source: "osm",
      updatedAt,
    },
  };
}
