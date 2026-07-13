import type { LockFeature, LockOperationalStatus } from "../../../src/types/lock";
import type { Position } from "geojson";

type OperationalClassification = {
  operationalStatus: LockOperationalStatus;
  operationalStatusReason?: string;
};

type ClassifyInput = {
  tags?: Record<string, string>;
  name: string;
  waterway?: string;
  source: unknown;
  phone?: string;
  vhfChannel?: string;
  coordinates?: Position;
};

const FRANCE_BOUNDS = {
  minLon: -5.5,
  maxLon: 10.0,
  minLat: 41.0,
  maxLat: 51.6,
};

const FOREIGN_NAME_PATTERN =
  /\b(bruxelles|charleroi|belgique|belgium|li[eè]ge|namur|anvers|antwerp|maastricht|vis[eé]|mons|tournai)\b/i;
const DISUSED_NAME_PATTERN =
  /\b(disused|abandoned|d[eé]laiss[eé]|ruin|inutilis|hors service|no longer|obsolete)\b/i;
const ANCIEN_CANAL_PATTERN = /\bancien\s+(canal|écluse|ecluse)\b/i;
const HISTORIC_NAME_PATTERN = /\b(historic lock|heritage lock|monument)\b/i;

function isLockRelatedTag(key: string, value: string): boolean {
  const normalizedKey = key.toLowerCase();
  const normalizedValue = value.toLowerCase();

  if (normalizedKey.includes("lock")) {
    return true;
  }

  if (normalizedValue.includes("lock")) {
    return true;
  }

  return normalizedValue === "yes";
}

function classifyFromOsmTags(tags: Record<string, string>): OperationalClassification | undefined {
  for (const [key, value] of Object.entries(tags)) {
    if (
      (key.startsWith("abandoned:") && isLockRelatedTag(key, value)) ||
      (key === "abandoned" && value === "yes") ||
      (key === "lock" && value === "abandoned") ||
      (key === "ruins" && value === "yes")
    ) {
      return { operationalStatus: "abandoned", operationalStatusReason: `${key}=${value}` };
    }
  }

  for (const [key, value] of Object.entries(tags)) {
    if (
      (key.startsWith("disused:") && isLockRelatedTag(key, value)) ||
      (key === "disused" && value === "yes") ||
      (key === "lock" && value === "disused") ||
      (key === "waterway" && value === "disused")
    ) {
      return { operationalStatus: "disused", operationalStatusReason: `${key}=${value}` };
    }
  }

  if (tags.historic === "lock_gate" || (tags.historic === "yes" && (tags.lock || tags.waterway === "lock_gate"))) {
    return { operationalStatus: "historic", operationalStatusReason: `historic=${tags.historic}` };
  }

  return undefined;
}

function isOutsideFrance(coordinates?: Position): boolean {
  if (!coordinates || coordinates.length < 2) {
    return false;
  }

  const [lon, lat] = coordinates;
  return (
    lon < FRANCE_BOUNDS.minLon ||
    lon > FRANCE_BOUNDS.maxLon ||
    lat < FRANCE_BOUNDS.minLat ||
    lat > FRANCE_BOUNDS.maxLat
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

function hasOfficialRegistry(source: unknown): boolean {
  return normalizeSource(source).split(",").some((entry) => entry.trim() === "euris");
}

function hasDirectContacts(phone?: string, vhfChannel?: string): boolean {
  return Boolean(phone || vhfChannel);
}

function classifyFromNames(name: string, waterway?: string): OperationalClassification | undefined {
  const label = `${name} ${waterway || ""}`;

  if (FOREIGN_NAME_PATTERN.test(label) || /centre historique/i.test(name)) {
    return { operationalStatus: "foreign", operationalStatusReason: "foreign_waterway_name" };
  }

  if (DISUSED_NAME_PATTERN.test(label)) {
    const status = /\babandoned\b/i.test(label) ? "abandoned" : "disused";
    return { operationalStatus: status, operationalStatusReason: "name_pattern" };
  }

  if (ANCIEN_CANAL_PATTERN.test(label) || /^ancien\b/i.test(name.trim())) {
    return { operationalStatus: "disused", operationalStatusReason: "former_canal_name" };
  }

  if (HISTORIC_NAME_PATTERN.test(label)) {
    return { operationalStatus: "historic", operationalStatusReason: "historic_name" };
  }

  return undefined;
}

export function classifyOperationalStatus(input: ClassifyInput): OperationalClassification {
  if (input.tags) {
    const fromTags = classifyFromOsmTags(input.tags);
    if (fromTags) {
      return fromTags;
    }
  }

  const fromNames = classifyFromNames(input.name, input.waterway);
  if (fromNames) {
    return fromNames;
  }

  if (isOutsideFrance(input.coordinates)) {
    return { operationalStatus: "foreign", operationalStatusReason: "outside_france_bounds" };
  }

  if (hasOfficialRegistry(input.source) && hasDirectContacts(input.phone, input.vhfChannel)) {
    return { operationalStatus: "active", operationalStatusReason: "euris_registry" };
  }

  if (input.name.trim() === "Lock" && !hasOfficialRegistry(input.source) && !hasDirectContacts(input.phone, input.vhfChannel)) {
    return { operationalStatus: "unverified", operationalStatusReason: "unnamed_osm_without_registry" };
  }

  if (hasOfficialRegistry(input.source)) {
    return { operationalStatus: "active", operationalStatusReason: "euris_registry" };
  }

  return { operationalStatus: "active", operationalStatusReason: "default_active" };
}

export type OperationalStatusStats = Record<LockOperationalStatus, number>;

export function countOperationalStatuses(
  features: Array<{ properties: { operationalStatus?: LockOperationalStatus } }>,
): OperationalStatusStats {
  const stats: OperationalStatusStats = {
    active: 0,
    disused: 0,
    abandoned: 0,
    historic: 0,
    foreign: 0,
    unverified: 0,
    unknown: 0,
  };

  for (const feature of features) {
    const status = feature.properties.operationalStatus || "unknown";
    stats[status] += 1;
  }

  return stats;
}

export function formatOperationalStatusStats(stats: OperationalStatusStats): string {
  return [
    `${stats.active} active`,
    `${stats.disused} disused`,
    `${stats.abandoned} abandoned`,
    `${stats.historic} historic`,
    `${stats.foreign} foreign`,
    `${stats.unverified} unverified`,
  ].join(" · ");
}

export function applyOperationalStatus(feature: LockFeature, tags?: Record<string, string>): LockFeature {
  const properties = feature.properties;
  const classification = classifyOperationalStatus({
    tags,
    name: properties.name,
    waterway: properties.waterway,
    source: properties.source,
    phone: properties.phone,
    vhfChannel: properties.vhfChannel,
    coordinates: feature.geometry.coordinates,
  });

  return {
    ...feature,
    properties: {
      ...properties,
      operationalStatus: classification.operationalStatus,
      operationalStatusReason: classification.operationalStatusReason,
    },
  };
}
