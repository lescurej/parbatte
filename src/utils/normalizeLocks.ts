import type { LockFeatureCollection, LockOperationalStatus, LockProperties } from "../types/lock";
import { stripGenericLockPhone } from "./lockNameMatching";

function normalizeSource(source: unknown): string {
  if (Array.isArray(source)) {
    return source.map(String).filter(Boolean).join(",");
  }

  if (typeof source === "string" && source.length > 0) {
    return source;
  }

  return "unknown";
}

function normalizeOperationalStatus(value: unknown): LockOperationalStatus | undefined {
  if (
    value === "active" ||
    value === "disused" ||
    value === "abandoned" ||
    value === "historic" ||
    value === "foreign" ||
    value === "unverified" ||
    value === "unknown"
  ) {
    return value;
  }

  return undefined;
}

export function normalizeLockProperties(
  properties: Record<string, unknown>,
): LockProperties {
  return {
    id: String(properties.id ?? ""),
    name: String(properties.name ?? "Lock"),
    waterway: properties.waterway ? String(properties.waterway) : undefined,
    chamberLength: typeof properties.chamberLength === "number" ? properties.chamberLength : undefined,
    chamberWidth: typeof properties.chamberWidth === "number" ? properties.chamberWidth : undefined,
    maxBeam: typeof properties.maxBeam === "number" ? properties.maxBeam : undefined,
    maxHeight: typeof properties.maxHeight === "number" ? properties.maxHeight : undefined,
    maxDraught: typeof properties.maxDraught === "number" ? properties.maxDraught : undefined,
    vhfChannel: properties.vhfChannel ? String(properties.vhfChannel) : undefined,
    phone: stripGenericLockPhone(properties.phone ? String(properties.phone) : undefined),
    pccName: properties.pccName ? String(properties.pccName) : undefined,
    openingHours: properties.openingHours ? String(properties.openingHours) : undefined,
    status:
      properties.status === "open" ||
      properties.status === "closed" ||
      properties.status === "maintenance" ||
      properties.status === "unknown"
        ? properties.status
        : undefined,
    statusMessage: properties.statusMessage ? String(properties.statusMessage) : undefined,
    statusUpdatedAt: properties.statusUpdatedAt ? String(properties.statusUpdatedAt) : undefined,
    operationalStatus: normalizeOperationalStatus(properties.operationalStatus),
    operationalStatusReason: properties.operationalStatusReason
      ? String(properties.operationalStatusReason)
      : undefined,
    source: normalizeSource(properties.source),
    dataQuality:
      properties.dataQuality === "verified" ||
      properties.dataQuality === "auto" ||
      properties.dataQuality === "inferred"
        ? properties.dataQuality
        : "auto",
    updatedAt: String(properties.updatedAt ?? ""),
  };
}

function isObsoleteGenericLockGate(properties: LockProperties): boolean {
  return properties.name === "Lock" && properties.waterway === "lock_gate";
}

export function normalizeLockCollection(collection: LockFeatureCollection): LockFeatureCollection {
  return {
    type: "FeatureCollection",
    features: collection.features
      .map((feature) => ({
        ...feature,
        properties: normalizeLockProperties(feature.properties as unknown as Record<string, unknown>),
      }))
      .filter((feature) => !isObsoleteGenericLockGate(feature.properties)),
  };
}

export function formatLockSources(source: string): string {
  return source
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean)
    .join(" · ");
}
