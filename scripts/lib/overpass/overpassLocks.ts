import type { FranceTile } from "../core/franceTiles";
import { getDistanceMeters } from "../core/geoUtils";
import { resolveLockName, resolveLockWaterway } from "../locks/resolveLockName";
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

export type RawOsmLock = {
  id: string;
  osmType: "node" | "way";
  osmId: number;
  name: string;
  waterway?: string;
  lat: number;
  lon: number;
  tags: Record<string, string>;
};

const LOCK_NAME_DISTANCE_METERS = 120;

function buildTileQuery(tile: FranceTile): string {
  const bbox = buildTileBbox(tile);

  return `
    [out:json][timeout:90];
    (
      node["waterway"="lock_gate"](${bbox});
      node["lock"="yes"](${bbox});
      way["waterway"="lock_gate"](${bbox});
      way["lock"="yes"](${bbox});
      way["lock_name"](${bbox});
      node["lock_name"](${bbox});
    );
    out center;
  `;
}

type NamedLockHint = {
  name: string;
  lat: number;
  lon: number;
  waterway?: string;
};

function getElementCoordinates(element: OsmElement): [number, number] | null {
  const lat = element.lat ?? element.center?.lat;
  const lon = element.lon ?? element.center?.lon;

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return null;
  }

  return [lon as number, lat as number];
}

function buildNamedLockHints(elements: OsmElement[]): NamedLockHint[] {
  const hints: NamedLockHint[] = [];

  for (const element of elements) {
    const tags = element.tags || {};
    const lockName = tags.lock_name?.trim();

    if (!lockName) {
      continue;
    }

    const coordinates = getElementCoordinates(element);

    if (!coordinates) {
      continue;
    }

    hints.push({
      name: lockName,
      lon: coordinates[0],
      lat: coordinates[1],
      waterway: tags.canal || tags.waterway,
    });
  }

  return hints;
}

function enrichTagsFromNearbyLockName(
  tags: Record<string, string>,
  coordinates: [number, number],
  hints: NamedLockHint[],
): Record<string, string> {
  if (tags.lock_name || tags.name) {
    return tags;
  }

  let bestHint: NamedLockHint | undefined;
  let bestDistance = LOCK_NAME_DISTANCE_METERS;

  for (const hint of hints) {
    const distance = getDistanceMeters(coordinates, [hint.lon, hint.lat]);

    if (distance <= bestDistance) {
      bestHint = hint;
      bestDistance = distance;
    }
  }

  if (!bestHint) {
    return tags;
  }

  return {
    ...tags,
    lock_name: bestHint.name,
    ...(bestHint.waterway && !tags.canal ? { canal: bestHint.waterway } : {}),
  };
}

function toRawLock(element: OsmElement, hints: NamedLockHint[]): RawOsmLock | null {
  const tags = element.tags || {};

  if (tags.waterway === "weir" || tags.name?.toLowerCase() === "weir") {
    return null;
  }

  const coordinates = getElementCoordinates(element);

  if (!coordinates) {
    return null;
  }

  if (element.type === "way" && !tags.lock_name && !tags.name && tags.waterway !== "lock_gate") {
    return null;
  }

  const enrichedTags = enrichTagsFromNearbyLockName(tags, coordinates, hints);

  return {
    id: `osm/${element.type}/${element.id}`,
    osmType: element.type,
    osmId: element.id,
    name: resolveLockName(enrichedTags),
    waterway: resolveLockWaterway(enrichedTags),
    lat: coordinates[1],
    lon: coordinates[0],
    tags: enrichedTags,
  };
}

async function fetchOsmLocksForTile(tile: FranceTile): Promise<RawOsmLock[]> {
  const payload = await queryOverpass<OsmElement>(tile.id, buildTileQuery(tile));
  const elements = payload.elements || [];
  const hints = buildNamedLockHints(elements);
  const byId = new Map<string, RawOsmLock>();

  for (const element of elements) {
    const lock = toRawLock(element, hints);

    if (lock) {
      byId.set(lock.id, lock);
    }
  }

  return [...byId.values()];
}

export async function fetchAllOsmLocks(tiles: FranceTile[]): Promise<RawOsmLock[]> {
  const locks: RawOsmLock[] = [];

  for (const tile of tiles) {
    const tileLocks = await fetchOsmLocksForTile(tile);
    locks.push(...tileLocks);
    console.log(`Fetched ${tileLocks.length} locks from ${tile.id}`);
    await wait(OVERPASS_REQUEST_DELAY_MS);
  }

  return locks;
}
