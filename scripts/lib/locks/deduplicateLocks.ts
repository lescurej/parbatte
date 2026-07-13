import type { LockFeature } from "../../../src/types/lock";
import { getDistanceMeters } from "../core/geoUtils";

const DEDUP_DISTANCE_METERS = 150;

function isGenericLockGate(feature: LockFeature): boolean {
  const { name, waterway, phone, vhfChannel } = feature.properties;
  return name === "Lock" && waterway === "lock_gate" && !phone && !vhfChannel;
}

function hasNamedIdentity(feature: LockFeature): boolean {
  const { name } = feature.properties;
  return name !== "Lock" && name.trim().length > 2;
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

function mergeProperties(base: LockFeature, incoming: LockFeature): LockFeature {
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

  return {
    ...base,
    properties: {
      ...base.properties,
      name: base.properties.name === "Lock" ? incoming.properties.name : base.properties.name,
      waterway: base.properties.waterway || incoming.properties.waterway,
      vhfChannel: base.properties.vhfChannel || incoming.properties.vhfChannel,
      phone: base.properties.phone || incoming.properties.phone,
      pccName: base.properties.pccName || incoming.properties.pccName,
      status: base.properties.status || incoming.properties.status,
      source: sources.join(","),
      dataQuality: hasVerifiedContact || sources.length > 1 ? "verified" : base.properties.dataQuality,
      updatedAt: incoming.properties.updatedAt,
    },
  };
}

export function deduplicateGenericLockGates(features: LockFeature[]): LockFeature[] {
  const removedIds = new Set<string>();
  const working = features.map((feature) => ({ ...feature, properties: { ...feature.properties } }));

  for (let index = 0; index < working.length; index += 1) {
    const feature = working[index];

    if (removedIds.has(feature.properties.id) || !isGenericLockGate(feature)) {
      continue;
    }

    let nearestIndex = -1;
    let nearestDistance = Number.POSITIVE_INFINITY;

    for (let candidateIndex = 0; candidateIndex < working.length; candidateIndex += 1) {
      if (candidateIndex === index || removedIds.has(working[candidateIndex].properties.id)) {
        continue;
      }

      const candidate = working[candidateIndex];

      if (!hasNamedIdentity(candidate)) {
        continue;
      }

      const distance = getDistanceMeters(feature.geometry.coordinates, candidate.geometry.coordinates);

      if (distance <= DEDUP_DISTANCE_METERS && distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = candidateIndex;
      }
    }

    if (nearestIndex !== -1) {
      working[nearestIndex] = mergeProperties(working[nearestIndex], feature);
      removedIds.add(feature.properties.id);
    }
  }

  return working.filter((feature) => !removedIds.has(feature.properties.id));
}
