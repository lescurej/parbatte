import type { FacilityFeature, FacilityPointFeature } from "../../../src/types/facility";
import { getOverpassFetchTiles } from "../core/overpassTiles";
import { subdivideTile, type FranceTile } from "../core/franceTiles";
import {
  buildFacilityId,
  isHaltName,
  resolveFacilityName,
} from "../facilities/resolveFacilityName";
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

export type RawOsmFacility = {
  id: string;
  osmType: "node" | "way";
  osmId: number;
  name: string;
  lat: number;
  lon: number;
  tags: Record<string, string>;
};

const OVERPASS_ELEMENT_THRESHOLD = 600;
const MAX_SUBDIVIDE_DEPTH = 3;

function buildTileQuery(tile: FranceTile): string {
  const bbox = buildTileBbox(tile);

  return `
    [out:json][timeout:90];
    (
      node["leisure"="marina"](${bbox});
      way["leisure"="marina"](${bbox});
      node["mooring"](${bbox});
      way["mooring"](${bbox});
      node["seamark:type"](${bbox});
      way["seamark:type"](${bbox});
      node["waterway"="dock"](${bbox});
      way["waterway"="dock"](${bbox});
      node["waterway"="fuel"](${bbox});
      node["seamark:small_craft_facility"](${bbox});
      node["name"~"Halte",i](${bbox});
      way["name"~"Halte",i](${bbox});
      node["name"~"Port de plaisance",i](${bbox});
      way["name"~"Port de plaisance",i](${bbox});
    );
    out center;
  `;
}

function getElementName(tags: Record<string, string>, facilityType: string): string {
  return resolveFacilityName(tags, facilityType);
}

function isLockRelatedOsmElement(tags: Record<string, string>): boolean {
  return (
    tags.waterway === "lock_gate" ||
    tags.lock === "yes" ||
    Boolean(tags.lock_name) ||
    (tags["seamark:type"] === "gate" && (tags.waterway === "lock_gate" || tags.lock === "yes"))
  );
}

export function isNonNauticalHalteElement(tags: Record<string, string>): boolean {
  const name = tags.name || "";

  if (!/\bhalte\b/i.test(name)) {
    return false;
  }

  if (tags.amenity === "kindergarten" || tags.amenity === "childcare") {
    return true;
  }

  if (/garderie/i.test(name)) {
    return true;
  }

  return (
    !tags.leisure &&
    !tags.mooring &&
    !tags["seamark:type"] &&
    tags.waterway !== "dock" &&
    tags.waterway !== "fuel"
  );
}

function toRawFacility(element: OsmElement): RawOsmFacility | null {
  const tags = element.tags || {};

  if (isLockRelatedOsmElement(tags) || isNonNauticalHalteElement(tags)) {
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
    name: getElementName(tags, "facility"),
    lat: lat as number,
    lon: lon as number,
    tags,
  };
}

async function fetchOsmFacilitiesForTile(tile: FranceTile): Promise<{
  facilities: RawOsmFacility[];
  elementCount: number;
}> {
  const payload = await queryOverpass<OsmElement>(tile.id, buildTileQuery(tile));
  const elements = payload.elements || [];

  const facilities = elements
    .map(toRawFacility)
    .filter((facility): facility is RawOsmFacility => facility !== null);

  return { facilities, elementCount: elements.length };
}

async function fetchOsmFacilitiesForTileResilient(
  tile: FranceTile,
  depth = 0,
): Promise<RawOsmFacility[]> {
  try {
    const { facilities, elementCount } = await fetchOsmFacilitiesForTile(tile);

    if (elementCount >= OVERPASS_ELEMENT_THRESHOLD && depth < MAX_SUBDIVIDE_DEPTH) {
      console.log(`Subdividing ${tile.id} after ${elementCount} Overpass elements`);
      return fetchSubTiles(tile, depth);
    }

    return facilities;
  } catch (error: unknown) {
    if (depth >= MAX_SUBDIVIDE_DEPTH) {
      throw error;
    }

    console.warn(`Overpass failed for ${tile.id}, subdividing (${depth + 1}/${MAX_SUBDIVIDE_DEPTH})`);
    return fetchSubTiles(tile, depth);
  }
}

async function fetchSubTiles(tile: FranceTile, depth: number): Promise<RawOsmFacility[]> {
  const subTiles = subdivideTile(tile, 2, 2);
  const byId = new Map<string, RawOsmFacility>();

  for (const subTile of subTiles) {
    const subFacilities = await fetchOsmFacilitiesForTileResilient(subTile, depth + 1);
    for (const facility of subFacilities) {
      byId.set(facility.id, facility);
    }
    console.log(`Fetched ${subFacilities.length} facilities from ${subTile.id}`);
    await wait(OVERPASS_REQUEST_DELAY_MS);
  }

  return [...byId.values()];
}

export async function fetchAllOsmFacilities(tiles?: FranceTile[]): Promise<RawOsmFacility[]> {
  const fetchTiles = tiles ?? getOverpassFetchTiles(2);
  const byId = new Map<string, RawOsmFacility>();

  for (const tile of fetchTiles) {
    const tileFacilities = await fetchOsmFacilitiesForTileResilient(tile);
    for (const facility of tileFacilities) {
      byId.set(facility.id, facility);
    }
    console.log(`Fetched ${tileFacilities.length} facilities from ${tile.id}`);
    await wait(OVERPASS_REQUEST_DELAY_MS);
  }

  return [...byId.values()];
}

function parseBooleanTag(value?: string): boolean | undefined {
  if (value === "yes" || value === "true" || value === "1") {
    return true;
  }

  if (value === "no" || value === "false" || value === "0") {
    return false;
  }

  return undefined;
}

function parseLengthMeters(value?: string): number | undefined {
  if (!value) {
    return undefined;
  }

  const normalized = value.replace(",", ".").trim();
  const metersMatch = normalized.match(/^([\d.]+)\s*m/i);

  if (metersMatch) {
    const parsed = Number.parseFloat(metersMatch[1]);
    return Number.isFinite(parsed) ? parsed : undefined;
  }

  const parsed = Number.parseFloat(normalized.replace(/[^\d.]/g, ""));

  return Number.isFinite(parsed) ? parsed : undefined;
}

function resolveOsmAddress(tags: Record<string, string>): string | undefined {
  if (tags["addr:full"]) {
    return tags["addr:full"];
  }

  const parts = [
    tags["addr:housenumber"],
    tags["addr:street"],
    tags["addr:postcode"],
    tags["addr:city"],
  ].filter(Boolean);

  return parts.length > 0 ? parts.join(" ") : undefined;
}

function resolveOsmWaterway(tags: Record<string, string>): string | undefined {
  return tags.waterway || tags.canal || tags.ref;
}

function resolveOsmVhf(tags: Record<string, string>): string | undefined {
  return tags.vhf || tags["seamark:radio_channel"] || tags["radio:channel"];
}

function resolveOsmRemark(tags: Record<string, string>): string | undefined {
  return (
    tags.description ||
    tags.note ||
    tags["seamark:notice:information"] ||
    tags.opening_hours
  );
}

function resolveOsmWebsite(tags: Record<string, string>): string | undefined {
  return tags.website || tags["contact:website"];
}

export function classifyOsmFacility(tags: Record<string, string>): FacilityFeature["properties"]["facilityType"] {
  const displayName = resolveFacilityName(tags, "facility");

  if (isHaltName(displayName, tags.description || tags.note)) {
    return "halt";
  }

  if (tags.leisure === "marina" || tags["seamark:type"] === "harbour") {
    return isHaltName(displayName) ? "halt" : "marina";
  }

  if (tags.waterway === "fuel" || tags["seamark:small_craft_facility:category"] === "fuel_station") {
    return "marina";
  }

  if (tags.mooring || tags["seamark:type"] === "mooring") {
    return isHaltName(displayName) ? "halt" : "mooring";
  }

  if (tags["seamark:type"] === "notice" && isHaltName(displayName, tags["seamark:notice:information"])) {
    return "halt";
  }

  if (tags["seamark:type"]) {
    return "seamark";
  }

  if (tags.waterway === "dock") {
    return "terminal";
  }

  if (isHaltName(displayName)) {
    return "halt";
  }

  return "mooring";
}

export function osmFacilityToFeature(raw: RawOsmFacility, updatedAt: string): FacilityPointFeature {
  const tags = raw.tags;
  const facilityType = classifyOsmFacility(tags);
  const featureId = buildFacilityId(raw.id, facilityType);
  const fuelStation =
    tags.waterway === "fuel" || tags["seamark:small_craft_facility:category"] === "fuel_station";

  return {
    type: "Feature",
    id: featureId,
    geometry: {
      type: "Point",
      coordinates: [raw.lon, raw.lat],
    },
    properties: {
      id: featureId,
      name: getElementName(tags, facilityType),
      facilityType,
      waterway: resolveOsmWaterway(tags),
      address: resolveOsmAddress(tags),
      phone: tags.phone || tags["contact:phone"],
      vhfChannel: resolveOsmVhf(tags),
      operator: tags.operator || tags["contact:operator"],
      seamarkType: tags["seamark:type"],
      mooringCategory: tags["seamark:mooring:category"] || tags.mooring,
      fee: tags.fee,
      maxStay: tags.maxstay,
      maxLengthM: parseLengthMeters(tags.maxlength || tags["maxlength:boat"]),
      maxDraughtM: parseLengthMeters(tags.maxdraft || tags.draught),
      remark: resolveOsmRemark(tags),
      services: {
        water: parseBooleanTag(tags["harbour:water_tap"]) ?? parseBooleanTag(tags.drinking_water),
        electricity:
          parseBooleanTag(tags["harbour:electricity"]) ?? parseBooleanTag(tags.power_supply),
        fuel:
          fuelStation ||
          parseBooleanTag(tags.fuel) ||
          Boolean(tags["seamark:small_craft_facility:category"]?.includes("fuel")),
        shower: parseBooleanTag(tags.shower),
        toilets: parseBooleanTag(tags.toilets),
      },
      website: resolveOsmWebsite(tags),
      source: "osm",
      updatedAt,
    },
  };
}
