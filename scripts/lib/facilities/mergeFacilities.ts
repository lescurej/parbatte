import type { FacilityFeature, FacilityFeatureCollection, FacilityPointFeature, FacilityType } from "../../../src/types/facility";
import type { VnfFacilityRecord } from "../vnf/parseVnfFacilities";
import { getDistanceMeters } from "../core/geoUtils";
import { normalizeLockName } from "../../../src/utils/lockNameMatching";
import { isGenericFacilityName, isHaltName, buildFacilityId } from "./resolveFacilityName";
import type { RawOsmBridge } from "../overpass/overpassBridges";
import type { RawOsmFacility } from "../overpass/overpassFacilities";

const MERGE_DISTANCE_METERS = 120;

const FACILITY_TYPE_PRIORITY: Record<FacilityType, number> = {
  terminal: 6,
  halt: 5,
  marina: 4,
  mooring: 3,
  bridge: 2,
  berth: 1,
  seamark: 0,
};

function pickFacilityType(left: FacilityType, right: FacilityType): FacilityType {
  return FACILITY_TYPE_PRIORITY[left] >= FACILITY_TYPE_PRIORITY[right] ? left : right;
}

function finalizePointFacility(feature: FacilityPointFeature): FacilityPointFeature {
  const { name, remark, facilityType, id } = feature.properties;
  const nextType =
    isHaltName(name, remark) && facilityType !== "terminal" && facilityType !== "bridge"
      ? "halt"
      : facilityType;

  if (nextType === facilityType) {
    return feature;
  }

  const baseId = id.split("#")[0];
  const nextId = buildFacilityId(baseId, nextType);

  return {
    ...feature,
    id: nextId,
    properties: {
      ...feature.properties,
      id: nextId,
      facilityType: nextType,
    },
  };
}

function mergeSources(current: string, incoming: string): string {
  const sources = new Set([...current.split(","), ...incoming.split(",")].filter(Boolean));
  return Array.from(sources).join(",");
}

function mergeServices(
  left?: FacilityPointFeature["properties"]["services"],
  right?: FacilityPointFeature["properties"]["services"],
): FacilityPointFeature["properties"]["services"] {
  return {
    water: left?.water || right?.water,
    electricity: left?.electricity || right?.electricity,
    fuel: left?.fuel || right?.fuel,
    pumpOut: left?.pumpOut || right?.pumpOut,
    shower: left?.shower || right?.shower,
    toilets: left?.toilets || right?.toilets,
  };
}

function mergePointFacility(base: FacilityPointFeature, incoming: FacilityPointFeature): FacilityPointFeature {
  const preferredName =
    base.properties.name.length >= incoming.properties.name.length
      ? base.properties.name
      : incoming.properties.name;

  return finalizePointFacility({
    ...base,
    id: base.id,
    properties: {
      ...base.properties,
      id: base.properties.id,
      name: isGenericFacilityName(preferredName)
        ? isGenericFacilityName(base.properties.name)
          ? incoming.properties.name
          : base.properties.name
        : preferredName,
      facilityType: pickFacilityType(base.properties.facilityType, incoming.properties.facilityType),
      waterway: base.properties.waterway || incoming.properties.waterway,
      address: base.properties.address || incoming.properties.address,
      phone: base.properties.phone || incoming.properties.phone,
      website: base.properties.website || incoming.properties.website,
      vhfChannel: base.properties.vhfChannel || incoming.properties.vhfChannel,
      operator: base.properties.operator || incoming.properties.operator,
      category: base.properties.category || incoming.properties.category,
      status: base.properties.status || incoming.properties.status,
      seamarkType: base.properties.seamarkType || incoming.properties.seamarkType,
      mooringCategory: base.properties.mooringCategory || incoming.properties.mooringCategory,
      fee: base.properties.fee || incoming.properties.fee,
      maxStay: base.properties.maxStay || incoming.properties.maxStay,
      remark: base.properties.remark || incoming.properties.remark,
      services: mergeServices(base.properties.services, incoming.properties.services),
      source: mergeSources(base.properties.source, incoming.properties.source),
      updatedAt: incoming.properties.updatedAt,
    },
  });
}

function findNearbyBridgeIndex(
  features: FacilityPointFeature[],
  feature: FacilityPointFeature,
  maxDistanceMeters: number,
): number {
  return features.findIndex((candidate) => {
    if (candidate.geometry.type !== "Point" || candidate.properties.facilityType !== "bridge") {
      return false;
    }

    const distance = getDistanceMeters(candidate.geometry.coordinates, feature.geometry.coordinates);

    if (distance > maxDistanceMeters) {
      return false;
    }

    return (
      scoreNameMatch(candidate.properties.name, feature.properties.name) >= 80 ||
      distance <= MERGE_DISTANCE_METERS
    );
  });
}

export function deduplicatePointFacilities(
  features: FacilityPointFeature[],
  options: { facilityType: FacilityType; maxDistanceMeters?: number },
): FacilityPointFeature[] {
  const maxDistanceMeters = options.maxDistanceMeters ?? MERGE_DISTANCE_METERS;
  const kept: FacilityPointFeature[] = [];

  for (const feature of features) {
    if (feature.properties.facilityType !== options.facilityType) {
      kept.push(feature);
      continue;
    }

    const nearbyIndex =
      options.facilityType === "bridge"
        ? findNearbyBridgeIndex(kept, feature, maxDistanceMeters)
        : kept.findIndex(
            (candidate) =>
              candidate.properties.facilityType === options.facilityType &&
              candidate.geometry.type === "Point" &&
              getDistanceMeters(candidate.geometry.coordinates, feature.geometry.coordinates) <=
                maxDistanceMeters,
          );

    if (nearbyIndex === -1) {
      kept.push(finalizePointFacility(feature));
      continue;
    }

    kept[nearbyIndex] = mergePointFacility(kept[nearbyIndex], feature);
  }

  return kept;
}

function findNearbyPointIndex(
  features: FacilityPointFeature[],
  feature: FacilityPointFeature,
): number {
  return features.findIndex((candidate) => {
    if (feature.geometry.type !== "Point" || candidate.geometry.type !== "Point") {
      return false;
    }

    const distance = getDistanceMeters(candidate.geometry.coordinates, feature.geometry.coordinates);

    if (distance > MERGE_DISTANCE_METERS) {
      return false;
    }

    const leisureTypes = new Set<FacilityType>(["marina", "halt", "mooring"]);
    const candidateIsTerminal = candidate.properties.facilityType === "terminal";
    const featureIsTerminal = feature.properties.facilityType === "terminal";
    const candidateIsLeisure = leisureTypes.has(candidate.properties.facilityType);
    const featureIsLeisure = leisureTypes.has(feature.properties.facilityType);

    if (
      (candidateIsTerminal && featureIsLeisure && !isGenericFacilityName(feature.properties.name)) ||
      (featureIsTerminal && candidateIsLeisure && !isGenericFacilityName(candidate.properties.name))
    ) {
      return scoreNameMatch(candidate.properties.name, feature.properties.name) >= 80;
    }

    return true;
  });
}

function scoreNameMatch(left: string, right: string): number {
  const a = normalizeLockName(left);
  const b = normalizeLockName(right);

  if (!a || !b) {
    return 0;
  }

  if (a === b) {
    return 100;
  }

  if (a.includes(b) || b.includes(a)) {
    return 80;
  }

  const aTokens = a.split(" ").filter((token) => token.length >= 4);
  const bTokens = b.split(" ").filter((token) => token.length >= 4);

  if (aTokens.some((token) => bTokens.includes(token))) {
    return 80;
  }

  return 0;
}

function enrichWithVnfRecords(
  points: FacilityPointFeature[],
  records: VnfFacilityRecord[],
  updatedAt: string,
): FacilityPointFeature[] {
  const enriched = [...points];

  for (const record of records) {
    const matchIndex = enriched.findIndex((feature) => {
      const nameScore = scoreNameMatch(feature.properties.name, record.name);
      const waterwayMatch =
        !record.waterwayHint ||
        !feature.properties.waterway ||
        normalizeLockName(feature.properties.waterway).includes(
          normalizeLockName(record.waterwayHint),
        ) ||
        normalizeLockName(record.waterwayHint).includes(normalizeLockName(feature.properties.waterway));

      return nameScore >= 80 && waterwayMatch;
    });

    if (matchIndex === -1) {
      continue;
    }

    const existing = enriched[matchIndex];
    const haltName = record.facilityType === "halt" && !isHaltName(existing.properties.name)
      ? `Halte fluviale de ${record.name}`
      : existing.properties.name;

    enriched[matchIndex] = mergePointFacility(existing, {
      ...existing,
      properties: {
        ...existing.properties,
        name: haltName,
        facilityType:
          existing.properties.facilityType === "terminal"
            ? existing.properties.facilityType
            : record.facilityType,
        waterway: existing.properties.waterway || record.waterwayHint,
        source: mergeSources(existing.properties.source, `vnf_pdf:${record.sourcePdf}`),
        updatedAt,
      },
    });
  }

  return enriched;
}

export function mergeFacilities(input: {
  terminals: FacilityFeatureCollection;
  berths: FacilityFeatureCollection;
  osmFacilities: RawOsmFacility[];
  osmBridges: RawOsmBridge[];
  osmToFeature: (raw: RawOsmFacility) => FacilityPointFeature;
  osmBridgeToFeature: (raw: RawOsmBridge) => FacilityPointFeature;
  vnfRecords: VnfFacilityRecord[];
  updatedAt: string;
}): FacilityFeatureCollection {
  const pointFeatures: FacilityPointFeature[] = [];

  for (const feature of input.terminals.features) {
    if (feature.geometry.type === "Point") {
      pointFeatures.push(feature as FacilityPointFeature);
    }
  }

  for (const raw of input.osmFacilities) {
    const feature = input.osmToFeature(raw);
    const nearbyIndex = findNearbyPointIndex(pointFeatures, feature);

    if (nearbyIndex === -1) {
      pointFeatures.push(feature);
      continue;
    }

    pointFeatures[nearbyIndex] = mergePointFacility(pointFeatures[nearbyIndex], feature);
  }

  for (const raw of input.osmBridges) {
    const feature = input.osmBridgeToFeature(raw);
    const nearbyIndex = findNearbyPointIndex(pointFeatures, feature);

    if (nearbyIndex === -1) {
      pointFeatures.push(feature);
      continue;
    }

    if (pointFeatures[nearbyIndex].properties.facilityType === "bridge") {
      pointFeatures[nearbyIndex] = mergePointFacility(pointFeatures[nearbyIndex], feature);
      continue;
    }

    pointFeatures.push(feature);
  }

  const enrichedPoints = enrichWithVnfRecords(pointFeatures, input.vnfRecords, input.updatedAt);
  const lineFeatures = input.berths.features.filter(
    (feature): feature is FacilityFeature & { geometry: { type: "LineString" } } =>
      feature.geometry.type === "LineString",
  );

  const features: FacilityFeature[] = [...enrichedPoints, ...lineFeatures]
    .map((feature) =>
      feature.geometry.type === "Point"
        ? finalizePointFacility(feature as FacilityPointFeature)
        : isHaltName(feature.properties.name, feature.properties.remark)
          ? {
              ...feature,
              properties: {
                ...feature.properties,
                facilityType: "halt" as const,
              },
            }
          : feature,
    )
    .sort((left, right) => left.properties.name.localeCompare(right.properties.name));

  return {
    type: "FeatureCollection",
    features,
  };
}

export type FacilityBuildStats = Record<string, number>;

export function countFacilityTypes(collection: FacilityFeatureCollection): FacilityBuildStats {
  const stats: FacilityBuildStats = {};

  for (const feature of collection.features) {
    const key = feature.properties.facilityType;
    stats[key] = (stats[key] || 0) + 1;
  }

  return stats;
}

export function formatFacilityStats(stats: FacilityBuildStats): string {
  return Object.entries(stats)
    .sort((left, right) => right[1] - left[1])
    .map(([type, count]) => `${count} ${type}`)
    .join(" · ");
}
