import type { MilestoneFeature } from "../../../src/types/milestone";
import type { FranceTile } from "../core/franceTiles";
import {
  formatMilestoneLabel,
  parseMilestonePkFromName,
  parseMilestonePkFromTags,
} from "../milestones/parseMilestonePk";
import {
  buildTileBbox,
  OVERPASS_REQUEST_DELAY_MS,
  queryOverpass,
  wait,
} from "./overpassClient";

type OsmNode = {
  type: "node";
  id: number;
  lat?: number;
  lon?: number;
  tags?: Record<string, string>;
};

function buildTileQuery(tile: FranceTile): string {
  const bbox = buildTileBbox(tile);

  return `
    [out:json][timeout:90];
    (
      node["seamark:type"="distance_mark"](${bbox});
      node["waterway"="milestone"](${bbox});
    );
    out body;
  `;
}

function toMilestoneFeature(element: OsmNode, updatedAt: string): MilestoneFeature | null {
  if (!Number.isFinite(element.lat) || !Number.isFinite(element.lon)) {
    return null;
  }

  const tags = element.tags || {};
  const pk =
    parseMilestonePkFromTags(tags) ??
    parseMilestonePkFromName(tags.name || "") ??
    parseMilestonePkFromName(tags["seamark:distance_mark:reference"] || "");

  if (pk === null) {
    return null;
  }

  const waterway = tags["seamark:distance_mark:waterway"] || tags.ref || tags.waterway;

  return {
    type: "Feature",
    id: `osm/node/${element.id}`,
    geometry: {
      type: "Point",
      coordinates: [element.lon as number, element.lat as number],
    },
    properties: {
      id: `osm/node/${element.id}`,
      pk,
      label: formatMilestoneLabel(pk),
      waterway: waterway === "milestone" ? tags.ref : waterway,
      source: "osm",
      updatedAt,
    },
  };
}

async function fetchOsmMilestonesForTile(
  tile: FranceTile,
  updatedAt: string,
): Promise<MilestoneFeature[]> {
  const payload = await queryOverpass<OsmNode>(tile.id, buildTileQuery(tile));

  return (payload.elements || [])
    .filter((element) => element.type === "node")
    .map((element) => toMilestoneFeature(element, updatedAt))
    .filter((feature): feature is MilestoneFeature => feature !== null);
}

export async function fetchAllOsmMilestones(
  tiles: FranceTile[],
  updatedAt: string,
): Promise<MilestoneFeature[]> {
  const byId = new Map<string, MilestoneFeature>();

  for (const tile of tiles) {
    const features = await fetchOsmMilestonesForTile(tile, updatedAt);

    for (const feature of features) {
      byId.set(feature.properties.id, feature);
    }

    console.log(`Fetched ${features.length} OSM milestones from ${tile.id}`);
    await wait(OVERPASS_REQUEST_DELAY_MS);
  }

  return [...byId.values()];
}
