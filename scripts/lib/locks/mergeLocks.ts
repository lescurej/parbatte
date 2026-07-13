import type { LockFeature, LockFeatureCollection } from "../../../src/types/lock";
import { applyOperationalStatus } from "./classifyOperationalStatus";
import { deduplicateGenericLockGates } from "./deduplicateLocks";
import { cleanLockFeatures } from "./cleanLocks";
import { getDistanceMeters } from "../core/geoUtils";
import type { RawOsmLock } from "../overpass/overpassLocks";
import { shouldMergeDuplicateLocks } from "../../../src/utils/lockNameMatching";
import { isGenericLockName, isGenericWaterwayTag, sanitizeLockWaterway } from "./resolveLockName";

const MERGE_DISTANCE_METERS = 150;

const OPERATIONAL_STATUS_PRIORITY = {
  abandoned: 6,
  disused: 5,
  foreign: 4,
  historic: 3,
  unverified: 2,
  unknown: 1,
  active: 0,
} as const;

function pickOperationalStatus(
  left?: LockFeature["properties"]["operationalStatus"],
  right?: LockFeature["properties"]["operationalStatus"],
): LockFeature["properties"]["operationalStatus"] {
  if (!left) {
    return right;
  }

  if (!right) {
    return left;
  }

  const leftPriority = OPERATIONAL_STATUS_PRIORITY[left];
  const rightPriority = OPERATIONAL_STATUS_PRIORITY[right];

  return leftPriority >= rightPriority ? left : right;
}

function getOsmContactFields(tags: Record<string, string>): {
  vhfChannel?: string;
  phone?: string;
} {
  const phone = tags.phone || tags["contact:phone"];
  const vhfChannel =
    tags.vhf ||
    tags.vhf_channel ||
    tags["seamark:radio_station:channel"] ||
    tags["communication:radio"];

  return {
    phone: phone?.trim() || undefined,
    vhfChannel: vhfChannel?.replace(/^canal\s+/i, "").trim() || undefined,
  };
}

function osmToFeature(lock: RawOsmLock, updatedAt: string): LockFeature {
  const contacts = getOsmContactFields(lock.tags);
  const hasContacts = Boolean(contacts.phone || contacts.vhfChannel);

  return applyOperationalStatus(
    {
      type: "Feature" as const,
      id: lock.id,
      geometry: {
        type: "Point",
        coordinates: [lock.lon, lock.lat],
      },
      properties: {
        id: lock.id,
        name: lock.name,
        waterway: lock.waterway,
        vhfChannel: contacts.vhfChannel,
        phone: contacts.phone,
        source: "osm",
        dataQuality: hasContacts ? "verified" : "auto",
        updatedAt,
      },
    },
    lock.tags,
  );
}

function normalizeSource(source: unknown): string {
  if (Array.isArray(source)) {
    return source.map(String).filter(Boolean).join(",");
  }

  if (typeof source === "string" && source.length > 0) {
    return source;
  }

  return "unknown";
}

function pickWaterway(left?: string, right?: string): string | undefined {
  const candidates = [left, right].filter((value): value is string => Boolean(value));
  const specific = candidates.find((value) => !isGenericWaterwayTag(value));

  return specific || candidates[0];
}

function mergeFeature(base: LockFeature, incoming: LockFeature): LockFeature {
  const sources = Array.from(
    new Set(
      [...normalizeSource(base.properties.source).split(","), ...normalizeSource(incoming.properties.source).split(",")].filter(
        Boolean,
      ),
    ),
  );
  const hasVerifiedContact = Boolean(
    base.properties.phone ||
      base.properties.vhfChannel ||
      incoming.properties.phone ||
      incoming.properties.vhfChannel,
  );

  const mergedName = isGenericLockName(base.properties.name)
    ? incoming.properties.name
    : isGenericLockName(incoming.properties.name)
      ? base.properties.name
      : base.properties.name.length >= incoming.properties.name.length
        ? base.properties.name
        : incoming.properties.name;

  return {
    ...base,
    properties: {
      ...base.properties,
      name: mergedName,
      waterway: sanitizeLockWaterway(
        pickWaterway(base.properties.waterway, incoming.properties.waterway),
        mergedName,
      ),
      vhfChannel: base.properties.vhfChannel || incoming.properties.vhfChannel,
      phone: base.properties.phone || incoming.properties.phone,
      pccName: base.properties.pccName || incoming.properties.pccName,
      status: base.properties.status || incoming.properties.status,
      operationalStatus: pickOperationalStatus(
        base.properties.operationalStatus,
        incoming.properties.operationalStatus,
      ),
      operationalStatusReason:
        base.properties.operationalStatusReason || incoming.properties.operationalStatusReason,
      source: sources.join(","),
      dataQuality: hasVerifiedContact || sources.length > 1 ? "verified" : base.properties.dataQuality,
      updatedAt: incoming.properties.updatedAt,
    },
  };
}

function findNearbyMergeIndex(features: LockFeature[], incoming: LockFeature): number {
  if (incoming.geometry.type !== "Point") {
    return -1;
  }

  return features.findIndex((feature) => {
    if (feature.geometry.type !== "Point") {
      return false;
    }

    if (
      getDistanceMeters(feature.geometry.coordinates, incoming.geometry.coordinates) >
      MERGE_DISTANCE_METERS
    ) {
      return false;
    }

    return shouldMergeDuplicateLocks(feature.properties.name, incoming.properties.name, {
      leftWaterway: feature.properties.waterway,
      rightWaterway: incoming.properties.waterway,
    });
  });
}

export function mergeLocks(
  osmLocks: RawOsmLock[],
  eurisCollection: LockFeatureCollection,
  updatedAt: string,
): LockFeatureCollection {
  const features: LockFeature[] = [];
  const tagById = new Map<string, Record<string, string>>();

  for (const osmLock of osmLocks) {
    tagById.set(osmLock.id, osmLock.tags);
    const feature = osmToFeature(osmLock, updatedAt);
    const nearbyIndex = findNearbyMergeIndex(features, feature);

    if (nearbyIndex === -1) {
      features.push(feature);
      continue;
    }

    features[nearbyIndex] = mergeFeature(features[nearbyIndex], feature);
  }

  for (const eurisFeature of eurisCollection.features) {
    if (eurisFeature.geometry.type !== "Point") {
      continue;
    }

    const nearbyIndex = findNearbyMergeIndex(features, eurisFeature);

    if (nearbyIndex === -1) {
      features.push(eurisFeature);
      continue;
    }

    features[nearbyIndex] = mergeFeature(features[nearbyIndex], eurisFeature);
  }

  const classified = features
    .map((feature) => {
      if (feature.geometry.type !== "Point") {
        return feature;
      }

      return applyOperationalStatus(feature, tagById.get(feature.properties.id));
    })
    .sort((left, right) => left.properties.name.localeCompare(right.properties.name));

  const dedupedGeneric = deduplicateGenericLockGates(classified);

  return {
    type: "FeatureCollection",
    features: cleanLockFeatures(dedupedGeneric, tagById),
  };
}
