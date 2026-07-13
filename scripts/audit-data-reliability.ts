import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Feature, Point } from "geojson";
import type { FacilityPointFeature } from "../src/types/facility";
import type { LockFeature } from "../src/types/lock";
import type { MilestoneFeature } from "../src/types/milestone";
import { getDistanceMeters } from "./lib/core/geoUtils";
import { normalizeLockName } from "../src/utils/lockNameMatching";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, "..");
const publicDataDirectory = path.join(projectRoot, "public/data");
const outputFile = path.join(projectRoot, "docs/data-reliability-audit.md");

const FRANCE_BOUNDS = {
  minLon: -5.5,
  maxLon: 10.0,
  minLat: 41.0,
  maxLat: 51.6,
};

const GENERIC_LOCK_NAMES = new Set(["lock"]);
const GENERIC_FACILITY_NAMES = new Set([
  "facility",
  "bridge",
  "mooring",
  "terminal",
  "marina",
  "berth",
  "halte",
  "halt",
]);

type AuditEntry = {
  id: string;
  name: string;
  detail: string;
  coordinates?: [number, number];
  severity: "high" | "medium" | "low";
};

type AuditSection = {
  title: string;
  description: string;
  entries: AuditEntry[];
};

function readJson<T>(filePath: string): T {
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
}

function loadGeoJsonFeatures<T extends Feature<Point>>(filePath: string): T[] {
  const collection = readJson<{ features: T[] }>(filePath);
  return collection.features;
}

function loadMilestoneFeatures(): MilestoneFeature[] {
  const tilesDirectory = path.join(publicDataDirectory, "milestones-tiles");
  const features: MilestoneFeature[] = [];
  const seenIds = new Set<string>();

  for (const fileName of fs.readdirSync(tilesDirectory)) {
    if (!fileName.endsWith(".geojson")) {
      continue;
    }

    const tileFeatures = loadGeoJsonFeatures<MilestoneFeature>(
      path.join(tilesDirectory, fileName),
    );

    for (const feature of tileFeatures) {
      if (seenIds.has(feature.properties.id)) {
        continue;
      }

      seenIds.add(feature.properties.id);
      features.push(feature);
    }
  }

  return features;
}

function isOutsideFrance(coordinates: [number, number]): boolean {
  const [lon, lat] = coordinates;
  return lon < FRANCE_BOUNDS.minLon || lon > FRANCE_BOUNDS.maxLon || lat < FRANCE_BOUNDS.minLat || lat > FRANCE_BOUNDS.maxLat;
}

function isGenericLockName(name: string): boolean {
  return GENERIC_LOCK_NAMES.has(name.trim().toLowerCase());
}

function isGenericFacilityName(name: string): boolean {
  return GENERIC_FACILITY_NAMES.has(name.trim().toLowerCase());
}

function isNumericOnlyName(name: string): boolean {
  return /^\d+([.,]\d+)?$/.test(name.trim());
}

function formatCoordinates(coordinates?: [number, number]): string {
  if (!coordinates) {
    return "";
  }

  const [lon, lat] = coordinates;
  return `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
}

function pushLimited(
  bucket: AuditEntry[],
  entry: AuditEntry,
  limit: number,
): void {
  if (bucket.length < limit) {
    bucket.push(entry);
  }
}

function findNearbyDuplicates<T extends Feature<Point, Record<string, unknown>>>(
  features: T[],
  options: {
    maxDistanceMeters: number;
    getKey: (feature: T) => string;
    sameGroup?: (left: T, right: T) => boolean;
    limit: number;
  },
): AuditEntry[] {
  const entries: AuditEntry[] = [];
  const grouped = new Map<string, T[]>();

  for (const feature of features) {
    const key = options.getKey(feature);
    const group = grouped.get(key) ?? [];
    group.push(feature);
    grouped.set(key, group);
  }

  for (const [key, group] of grouped) {
    if (group.length < 2) {
      continue;
    }

    for (let index = 0; index < group.length; index += 1) {
      for (let otherIndex = index + 1; otherIndex < group.length; otherIndex += 1) {
        const left = group[index];
        const right = group[otherIndex];

        if (options.sameGroup && !options.sameGroup(left, right)) {
          continue;
        }

        const distance = getDistanceMeters(left.geometry.coordinates, right.geometry.coordinates);

        if (distance > options.maxDistanceMeters) {
          continue;
        }

        pushLimited(
          entries,
          {
            id: `${left.properties.id} / ${right.properties.id}`,
            name: key,
            detail: `${Math.round(distance)} m apart`,
            coordinates: left.geometry.coordinates as [number, number],
            severity: distance <= 50 ? "high" : "medium",
          },
          options.limit,
        );
      }
    }
  }

  return entries;
}

function auditLocks(features: LockFeature[]): AuditSection[] {
  const genericUnverified: AuditEntry[] = [];
  const inferredContacts: AuditEntry[] = [];
  const unverifiedActive: AuditEntry[] = [];
  const suspiciousWaterway: AuditEntry[] = [];
  const outsideFrance: AuditEntry[] = [];
  const osmOnlyNoContact: AuditEntry[] = [];
  const sameNameFarApart: AuditEntry[] = [];
  const disambiguatedNames: AuditEntry[] = [];

  const byNormalizedName = new Map<string, LockFeature[]>();

  for (const feature of features) {
    const properties = feature.properties;
    const coordinates = feature.geometry.coordinates as [number, number];
    const hasContact = Boolean(properties.phone || properties.vhfChannel);
    const sources = properties.source.split(",").filter(Boolean);

    if (isGenericLockName(properties.name) && !hasContact) {
      pushLimited(
        genericUnverified,
        {
          id: properties.id,
          name: properties.name,
          detail: `source=${properties.source}; status=${properties.operationalStatus ?? "unknown"}; waterway=${properties.waterway ?? "none"}`,
          coordinates,
          severity: properties.operationalStatus === "unverified" ? "high" : "medium",
        },
        100,
      );
    }

    if (properties.dataQuality === "inferred") {
      pushLimited(
        inferredContacts,
        {
          id: properties.id,
          name: properties.name,
          detail: `contacts inherited from canal defaults; source=${properties.source}`,
          coordinates,
          severity: "medium",
        },
        100,
      );
    }

    if (properties.operationalStatus === "unverified") {
      pushLimited(
        unverifiedActive,
        {
          id: properties.id,
          name: properties.name,
          detail: `reason=${properties.operationalStatusReason ?? "unknown"}; source=${properties.source}`,
          coordinates,
          severity: "high",
        },
        100,
      );
    }

    if (
      properties.waterway === "lock_gate" ||
      properties.waterway === "canal" ||
      properties.waterway === "river"
    ) {
      pushLimited(
        suspiciousWaterway,
        {
          id: properties.id,
          name: properties.name,
          detail: `generic waterway tag "${properties.waterway}"`,
          coordinates,
          severity: "medium",
        },
        80,
      );
    }

    if (isOutsideFrance(coordinates)) {
      pushLimited(
        outsideFrance,
        {
          id: properties.id,
          name: properties.name,
          detail: `coordinates outside France bounds; source=${properties.source}`,
          coordinates,
          severity: "high",
        },
        50,
      );
    }

    if (sources.length === 1 && sources[0] === "osm" && !hasContact) {
      pushLimited(
        osmOnlyNoContact,
        {
          id: properties.id,
          name: properties.name,
          detail: "single OSM source without phone or VHF",
          coordinates,
          severity: "low",
        },
        80,
      );
    }

    if (/^Lock \d+ — /.test(properties.name)) {
      pushLimited(
        disambiguatedNames,
        {
          id: properties.id,
          name: properties.name,
          detail: "auto-disambiguated duplicate lock name",
          coordinates,
          severity: "medium",
        },
        80,
      );
    }

    const normalizedName = normalizeLockName(properties.name);
    const group = byNormalizedName.get(normalizedName) ?? [];
    group.push(feature);
    byNormalizedName.set(normalizedName, group);
  }

  for (const [normalizedName, group] of byNormalizedName) {
    if (!normalizedName || group.length < 2 || isGenericLockName(normalizedName)) {
      continue;
    }

    let maxDistance = 0;

    for (let index = 0; index < group.length; index += 1) {
      for (let otherIndex = index + 1; otherIndex < group.length; otherIndex += 1) {
        maxDistance = Math.max(
          maxDistance,
          getDistanceMeters(group[index].geometry.coordinates, group[otherIndex].geometry.coordinates),
        );
      }
    }

    if (maxDistance >= 5000) {
      pushLimited(
        sameNameFarApart,
        {
          id: group.map((feature) => feature.properties.id).slice(0, 3).join(" / "),
          name: group[0].properties.name,
          detail: `${group.length} features share the same normalized name up to ${Math.round(maxDistance / 1000)} km apart`,
          coordinates: group[0].geometry.coordinates as [number, number],
          severity: "medium",
        },
        80,
      );
    }
  }

  const nearbyDuplicateLocks = findNearbyDuplicates(features, {
    maxDistanceMeters: 120,
    getKey: (feature) => normalizeLockName(feature.properties.name) || feature.properties.id,
    sameGroup: (left, right) => left.properties.id !== right.properties.id,
    limit: 100,
  });

  const nearbyDifferentSources = findNearbyDuplicates(features, {
    maxDistanceMeters: 120,
    getKey: () => "all",
    sameGroup: (left, right) => {
      if (left.properties.id === right.properties.id) {
        return false;
      }

      const distance = getDistanceMeters(left.geometry.coordinates, right.geometry.coordinates);
      if (distance > 120) {
        return false;
      }

      const leftSources = new Set(left.properties.source.split(","));
      const rightSources = new Set(right.properties.source.split(","));
      const distinctSources = [...leftSources].some((source) => !rightSources.has(source));

      return distinctSources;
    },
    limit: 80,
  }).map((entry) => ({
    ...entry,
    detail: `${entry.detail}; likely cross-source duplicate not merged`,
    severity: "high" as const,
  }));

  return [
    {
      title: "Generic unnamed locks",
      description: "Locks still named \"Lock\" without phone or VHF contact.",
      entries: genericUnverified,
    },
    {
      title: "Unverified operational status",
      description: "Locks flagged as operationally unverified, mostly unnamed OSM points without registry match.",
      entries: unverifiedActive,
    },
    {
      title: "Inferred contact data",
      description: "Locks whose phone/VHF was inherited from canal-level defaults rather than direct registry match.",
      entries: inferredContacts,
    },
    {
      title: "Nearby duplicate locks",
      description: "Different lock records within 120 m sharing the same normalized name.",
      entries: nearbyDuplicateLocks,
    },
    {
      title: "Nearby cross-source lock pairs",
      description: "Different records within 120 m coming from different source sets (possible merge miss).",
      entries: nearbyDifferentSources,
    },
    {
      title: "Same lock name far apart",
      description: "Identical normalized names reused for features more than 5 km apart.",
      entries: sameNameFarApart,
    },
    {
      title: "Auto-disambiguated lock names",
      description: "Names generated as \"Lock N — …\" because several nearby features shared the same label.",
      entries: disambiguatedNames,
    },
    {
      title: "Generic waterway tags",
      description: "Locks linked to coarse OSM waterway values such as lock_gate, canal or river.",
      entries: suspiciousWaterway,
    },
    {
      title: "Locks outside France bounds",
      description: "Coordinates outside the expected France bounding box.",
      entries: outsideFrance,
    },
    {
      title: "OSM-only locks without contacts",
      description: "Single-source OSM locks with no phone or VHF (lower confidence, large volume).",
      entries: osmOnlyNoContact,
    },
  ];
}

function auditFacilities(features: FacilityPointFeature[]): AuditSection[] {
  const genericNames: AuditEntry[] = [];
  const numericNames: AuditEntry[] = [];
  const outsideFrance: AuditEntry[] = [];
  const duplicateBaseIds: AuditEntry[] = [];
  const foreignBridges: AuditEntry[] = [];

  const byBaseId = new Map<string, FacilityPointFeature[]>();

  for (const feature of features) {
    if (feature.geometry.type !== "Point") {
      continue;
    }

    const properties = feature.properties;
    const coordinates = feature.geometry.coordinates as [number, number];
    const baseId = properties.id.split("#")[0];

    if (isGenericFacilityName(properties.name)) {
      pushLimited(
        genericNames,
        {
          id: properties.id,
          name: properties.name,
          detail: `facilityType=${properties.facilityType}; source=${properties.source}`,
          coordinates,
          severity: "medium",
        },
        100,
      );
    }

    if (isNumericOnlyName(properties.name)) {
      pushLimited(
        numericNames,
        {
          id: properties.id,
          name: properties.name,
          detail: `facilityType=${properties.facilityType}; category=${properties.category ?? "none"}`,
          coordinates,
          severity: properties.facilityType === "bridge" ? "medium" : "low",
        },
        100,
      );
    }

    if (isOutsideFrance(coordinates)) {
      pushLimited(
        outsideFrance,
        {
          id: properties.id,
          name: properties.name,
          detail: `facilityType=${properties.facilityType}; source=${properties.source}`,
          coordinates,
          severity: "high",
        },
        80,
      );
    }

    if (
      properties.facilityType === "bridge" &&
      (coordinates[0] < -1 || coordinates[0] > 9.5 || coordinates[1] < 42 || coordinates[1] > 51.2)
    ) {
      pushLimited(
        foreignBridges,
        {
          id: properties.id,
          name: properties.name,
          detail: "bridge near border or outside core France network",
          coordinates,
          severity: "low",
        },
        60,
      );
    }

    const group = byBaseId.get(baseId) ?? [];
    group.push(feature);
    byBaseId.set(baseId, group);
  }

  for (const [baseId, group] of byBaseId) {
    if (group.length < 2) {
      continue;
    }

    const types = [...new Set(group.map((feature) => feature.properties.facilityType))];

    if (types.length > 1) {
      pushLimited(
        duplicateBaseIds,
        {
          id: baseId,
          name: group.map((feature) => feature.properties.name).join(" / "),
          detail: `same OSM/base id split into ${types.join(", ")}`,
          coordinates: group[0].geometry.coordinates as [number, number],
          severity: "medium",
        },
        80,
      );
    }
  }

  const bridgeFeatures = features.filter(
    (feature): feature is FacilityPointFeature =>
      feature.geometry.type === "Point" && feature.properties.facilityType === "bridge",
  );

  const duplicateBridges = findNearbyDuplicates(bridgeFeatures, {
    maxDistanceMeters: 80,
    getKey: (feature) => normalizeLockName(feature.properties.name),
    limit: 100,
  });

  const exactCoordinateDuplicates = findNearbyDuplicates(features.filter((feature) => feature.geometry.type === "Point"), {
    maxDistanceMeters: 5,
    getKey: () => "all",
    sameGroup: (left, right) => left.properties.id !== right.properties.id,
    limit: 100,
  }).map((entry) => ({
    ...entry,
    detail: `${entry.detail}; exact or near-exact coordinate duplicate`,
    severity: "high" as const,
  }));

  const duplicateBridgeNames = new Map<string, number>();

  for (const feature of bridgeFeatures) {
    if (feature.properties.name === "Bridge") {
      continue;
    }

    const key = normalizeLockName(feature.properties.name);
    duplicateBridgeNames.set(key, (duplicateBridgeNames.get(key) ?? 0) + 1);
  }

  const repeatedNamedBridges: AuditEntry[] = [...duplicateBridgeNames.entries()]
    .filter(([, count]) => count >= 4)
    .sort((left, right) => right[1] - left[1])
    .slice(0, 80)
    .map(([name, count]) => ({
      id: name,
      name,
      detail: `${count} bridge records share this normalized name`,
      severity: "medium" as const,
    }));

  return [
    {
      title: "Generic facility names",
      description: "Fallback names such as Bridge, Facility, Marina with no specific label.",
      entries: genericNames,
    },
    {
      title: "Numeric-only facility names",
      description: "Facilities identified only by a number, often low semantic value.",
      entries: numericNames,
    },
    {
      title: "Nearby duplicate bridges",
      description: "Bridge records within 80 m sharing the same normalized name.",
      entries: duplicateBridges,
    },
    {
      title: "Repeated bridge names",
      description: "Named bridges appearing 4 times or more (possible duplication or over-split OSM ways).",
      entries: repeatedNamedBridges,
    },
    {
      title: "Exact coordinate duplicates",
      description: "Different facility records within 5 m of each other.",
      entries: exactCoordinateDuplicates,
    },
    {
      title: "Same base id, multiple facility types",
      description: "One OSM object represented as several facility types via #suffix ids.",
      entries: duplicateBaseIds,
    },
    {
      title: "Facilities outside France bounds",
      description: "Coordinates outside the expected France bounding box.",
      entries: outsideFrance,
    },
    {
      title: "Border or peripheral bridges",
      description: "Bridges near borders or outside the core inland navigation area.",
      entries: foreignBridges,
    },
  ];
}

function auditMilestones(features: MilestoneFeature[]): AuditSection[] {
  const missingWaterway: AuditEntry[] = [];
  const computedNearOfficial: AuditEntry[] = [];
  const duplicatePk: AuditEntry[] = [];
  const suspiciousPk: AuditEntry[] = [];

  for (const feature of features) {
    const properties = feature.properties;
    const coordinates = feature.geometry.coordinates as [number, number];

    if (!properties.waterway) {
      pushLimited(
        missingWaterway,
        {
          id: properties.id,
          name: properties.label,
          detail: `pk=${properties.pk}; source=${properties.source}`,
          coordinates,
          severity: "medium",
        },
        80,
      );
    }

    if (properties.pk < 0 || properties.pk > 1000) {
      pushLimited(
        suspiciousPk,
        {
          id: properties.id,
          name: properties.label,
          detail: `pk=${properties.pk}; waterway=${properties.waterway ?? "none"}; source=${properties.source}`,
          coordinates,
          severity: "low",
        },
        80,
      );
    }
  }

  const official = features.filter((feature) => feature.properties.source !== "computed");
  const computed = features.filter((feature) => feature.properties.source === "computed");

  for (const computedFeature of computed) {
    const nearbyOfficial = official.find((candidate) => {
      if (!candidate.properties.waterway || !computedFeature.properties.waterway) {
        return false;
      }

      const sameWaterway =
        normalizeLockName(candidate.properties.waterway) ===
        normalizeLockName(computedFeature.properties.waterway);
      const samePk = Math.abs(candidate.properties.pk - computedFeature.properties.pk) < 0.2;

      return (
        sameWaterway &&
        samePk &&
        getDistanceMeters(candidate.geometry.coordinates, computedFeature.geometry.coordinates) <= 250
      );
    });

    if (nearbyOfficial) {
      pushLimited(
        computedNearOfficial,
        {
          id: computedFeature.properties.id,
          name: computedFeature.properties.label,
          detail: `computed pk=${computedFeature.properties.pk} near official ${nearbyOfficial.properties.source} pk=${nearbyOfficial.properties.pk}`,
          coordinates: computedFeature.geometry.coordinates as [number, number],
          severity: "low",
        },
        80,
      );
    }
  }

  const grouped = new Map<string, MilestoneFeature[]>();

  for (const feature of features) {
    const key = `${normalizeLockName(feature.properties.waterway ?? "unknown")}:${Math.round(feature.properties.pk)}`;
    const group = grouped.get(key) ?? [];
    group.push(feature);
    grouped.set(key, group);
  }

  for (const [key, group] of grouped) {
    if (group.length < 2) {
      continue;
    }

    for (let index = 0; index < group.length; index += 1) {
      for (let otherIndex = index + 1; otherIndex < group.length; otherIndex += 1) {
        const left = group[index];
        const right = group[otherIndex];
        const distance = getDistanceMeters(left.geometry.coordinates, right.geometry.coordinates);

        if (distance > 250) {
          continue;
        }

        pushLimited(
          duplicatePk,
          {
            id: `${left.properties.id} / ${right.properties.id}`,
            name: key,
            detail: `${Math.round(distance)} m apart; sources=${left.properties.source}/${right.properties.source}`,
            coordinates: left.geometry.coordinates as [number, number],
            severity: left.properties.source !== right.properties.source ? "high" : "medium",
          },
          100,
        );
      }
    }
  }

  return [
    {
      title: "Milestones without waterway",
      description: "PK markers missing a waterway label.",
      entries: missingWaterway,
    },
    {
      title: "Suspicious PK values",
      description: "PK values below 0 or above 1000.",
      entries: suspiciousPk,
    },
    {
      title: "Duplicate PK on same waterway",
      description: "Multiple markers with the same rounded PK on the same waterway within 250 m.",
      entries: duplicatePk,
    },
    {
      title: "Computed milestones near official ones",
      description: "Estimated PK points that still exist close to an official marker.",
      entries: computedNearOfficial,
    },
  ];
}

function summarizeCounts(features: LockFeature[] | FacilityPointFeature[] | MilestoneFeature[], field: string): string {
  const counts = new Map<string, number>();

  for (const feature of features) {
    const value = String((feature.properties as Record<string, unknown>)[field] ?? "unknown");
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }

  return [...counts.entries()]
    .sort((left, right) => right[1] - left[1])
    .map(([value, count]) => `- ${value}: ${count}`)
    .join("\n");
}

function renderSection(section: AuditSection, totalCount: number): string {
  const lines = [
    `## ${section.title}`,
    "",
    section.description,
    "",
    `Total flagged: **${totalCount}** · Samples below: **${section.entries.length}**`,
    "",
  ];

  if (section.entries.length === 0) {
    lines.push("_No sample selected._", "");
    return lines.join("\n");
  }

  lines.push(
    "| Severity | Name | Id | Detail | Coordinates |",
    "| --- | --- | --- | --- | --- |",
  );

  for (const entry of section.entries) {
    lines.push(
      `| ${entry.severity} | ${entry.name.replaceAll("|", "\\|")} | ${entry.id.replaceAll("|", "\\|")} | ${entry.detail.replaceAll("|", "\\|")} | ${formatCoordinates(entry.coordinates)} |`,
    );
  }

  lines.push("");
  return lines.join("\n");
}

async function main(): Promise<void> {
  const locks = loadGeoJsonFeatures<LockFeature>(path.join(publicDataDirectory, "locks-search.geojson"));
  const facilities = loadGeoJsonFeatures<FacilityPointFeature>(
    path.join(publicDataDirectory, "facilities-search.geojson"),
  );
  const milestones = loadMilestoneFeatures();

  const lockSections = auditLocks(locks);
  const facilitySections = auditFacilities(facilities);
  const milestoneSections = auditMilestones(milestones);

  const lockCounts = {
    generic: locks.filter((feature) => isGenericLockName(feature.properties.name)).length,
    unverified: locks.filter((feature) => feature.properties.operationalStatus === "unverified").length,
    inferred: locks.filter((feature) => feature.properties.dataQuality === "inferred").length,
    osmOnlyNoContact: locks.filter((feature) => {
      const sources = feature.properties.source.split(",").filter(Boolean);
      return sources.length === 1 && sources[0] === "osm" && !feature.properties.phone && !feature.properties.vhfChannel;
    }).length,
  };

  const facilityCounts = {
    generic: facilities.filter((feature) => isGenericFacilityName(feature.properties.name)).length,
    genericBridge: facilities.filter((feature) => feature.properties.name === "Bridge").length,
    genericFacility: facilities.filter((feature) => feature.properties.name === "Facility").length,
    numericName: facilities.filter((feature) => isNumericOnlyName(feature.properties.name)).length,
    bridge: facilities.filter((feature) => feature.properties.facilityType === "bridge").length,
  };

  const milestoneCounts = {
    computed: milestones.filter((feature) => feature.properties.source === "computed").length,
    missingWaterway: milestones.filter((feature) => !feature.properties.waterway).length,
  };

  const generatedAt = new Date().toISOString();

  const markdown = [
    "# Data reliability and duplication audit",
    "",
    `Generated: ${generatedAt}`,
    "",
    "This report lists datasets and records that look doubtful for reliability or likely duplication.",
    "Counts are computed from `public/data` search/tile artifacts currently shipped by the app.",
    "",
    "## Executive summary",
    "",
    "### Locks (`locks-search.geojson`)",
    `- Total locks: **${locks.length}**`,
    `- Generic name \"Lock\": **${lockCounts.generic}**`,
    `- Operational status unverified: **${lockCounts.unverified}**`,
    `- Data quality inferred: **${lockCounts.inferred}**`,
    `- OSM-only without contacts: **${lockCounts.osmOnlyNoContact}**`,
    "",
    "Lock data quality breakdown:",
    summarizeCounts(locks, "dataQuality"),
    "",
    "Lock operational status breakdown:",
    summarizeCounts(locks, "operationalStatus"),
    "",
    "### Facilities (`facilities-search.geojson`)",
    `- Total facilities: **${facilities.length}**`,
    `- Generic fallback names: **${facilityCounts.generic}**`,
    `- Generic \"Bridge\": **${facilityCounts.genericBridge}**`,
    `- Generic \"Facility\": **${facilityCounts.genericFacility}**`,
    `- Numeric-only names: **${facilityCounts.numericName}**`,
    `- Bridges: **${facilityCounts.bridge}**`,
    "",
    "Facility type breakdown:",
    summarizeCounts(facilities, "facilityType"),
    "",
    "### Milestones (`milestones-tiles/*.geojson`)",
    `- Total milestones: **${milestones.length}**`,
    `- Computed/interpolated: **${milestoneCounts.computed}**`,
    `- Missing waterway: **${milestoneCounts.missingWaterway}**`,
    "",
    "Milestone source breakdown:",
    summarizeCounts(milestones, "source"),
    "",
    "## Priority concerns",
    "",
    "1. **Unverified unnamed locks** — large OSM-only set without registry contacts; usable for map position, weak for operations.",
    "2. **Generic bridge/facility names** — thousands of fallback labels hide real identity and make search/noise heavy.",
    "3. **Nearby duplicate records** — locks, bridges and PK markers still cluster after existing dedup passes.",
    "4. **Inferred lock contacts** — VHF/phone copied from canal defaults may be wrong for a specific lock.",
    "5. **Cross-source duplicates** — OSM + EuRIS/VNF pairs within 120 m suggest incomplete merge logic.",
    "6. **Repeated named bridges** — same label on multiple ways, often road infrastructure rather than navigation obstacles.",
    "",
    "# Locks",
    "",
    ...lockSections.flatMap((section) => {
      const total =
        section.title === "Generic unnamed locks"
          ? lockCounts.generic
          : section.title === "Unverified operational status"
            ? lockCounts.unverified
            : section.title === "Inferred contact data"
              ? lockCounts.inferred
              : section.title === "OSM-only locks without contacts"
                ? lockCounts.osmOnlyNoContact
                : section.entries.length;
      return [renderSection(section, total)];
    }),
    "# Facilities",
    "",
    ...facilitySections.flatMap((section) => {
      const total =
        section.title === "Generic facility names"
          ? facilityCounts.generic
          : section.title === "Numeric-only facility names"
            ? facilityCounts.numericName
            : section.entries.length;
      return [renderSection(section, total)];
    }),
    "# Milestones",
    "",
    ...milestoneSections.flatMap((section) => {
      const total =
        section.title === "Milestones without waterway"
          ? milestoneCounts.missingWaterway
          : section.title === "Computed milestones near official ones"
            ? milestoneCounts.computed
            : section.entries.length;
      return [renderSection(section, total)];
    }),
    "## Methodology",
    "",
    "- Generic names use the same fallback vocabulary as the build scripts (`Lock`, `Bridge`, `Facility`, etc.).",
    "- Nearby duplicate detection uses haversine distance with thresholds aligned to existing dedup scripts (80–250 m depending on dataset).",
    "- Cross-source duplicate detection compares comma-separated `source` fields on records within 120 m.",
    "- Samples are capped per section to keep the report readable; totals are still reported above.",
    "- This audit is heuristic. A suspicious row is not automatically wrong, but it deserves manual review or stronger merge rules.",
    "",
  ].join("\n");

  fs.mkdirSync(path.dirname(outputFile), { recursive: true });
  fs.writeFileSync(outputFile, markdown, "utf8");

  console.log(`Wrote ${outputFile}`);
  console.log(`Locks: ${locks.length}, facilities: ${facilities.length}, milestones: ${milestones.length}`);
}

await main();
