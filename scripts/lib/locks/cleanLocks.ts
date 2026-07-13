import type { LockFeature } from "../../../src/types/lock";
import { getDistanceMeters } from "../core/geoUtils";
import { normalizeLockName, shouldMergeDuplicateLocks } from "../../../src/utils/lockNameMatching";
import {
  extractOsmNumericId,
  getLockReference,
  isCanalLikeLockName,
  isGenericLockName,
  isGenericWaterwayTag,
  isNumericLockName,
  isWaterwayNameUsedAsLockName,
  normalizeLockDisplayName,
  resolveLockName,
  sanitizeLockWaterway,
} from "./resolveLockName";

const MERGE_DISTANCE_METERS = 250;

function stripDisambiguationSuffix(name: string): string {
  return name.replace(/\s*\(#\d+\)$/, "").replace(/\s+/g, " ").trim();
}

function sortFeatures(features: LockFeature[]): LockFeature[] {
  return [...features].sort((left, right) => {
    const [leftLon, leftLat] = left.geometry.coordinates;
    const [rightLon, rightLat] = right.geometry.coordinates;

    if (leftLon !== rightLon) {
      return leftLon - rightLon;
    }

    return leftLat - rightLat;
  });
}

function shouldUseCanalLockNaming(baseName: string, feature: LockFeature, tags?: Record<string, string>): boolean {
  if (isGenericLockName(baseName) || isGenericWaterwayTag(baseName)) {
    return false;
  }

  if (isWaterwayNameUsedAsLockName(baseName, tags || {})) {
    return true;
  }

  return (
    isGenericWaterwayTag(feature.properties.waterway) &&
    !isCanalLikeLockName(baseName) &&
    !isNumericLockName(baseName) &&
    baseName.trim().length > 0
  );
}

function buildDisambiguatedName(baseName: string, feature: LockFeature, index: number, tags?: Record<string, string>): string {
  const reference = tags ? getLockReference(tags) : "";
  const osmId = extractOsmNumericId(feature.properties.id);

  if (shouldUseCanalLockNaming(baseName, feature, tags)) {
    if (reference) {
      return `Lock ${reference} — ${baseName}`;
    }

    return `Lock ${index} — ${baseName}`;
  }

  if (isNumericLockName(baseName)) {
    if (reference) {
      return `Lock ${reference}`;
    }

    if (osmId) {
      return `Lock ${osmId}`;
    }

    return `Lock ${baseName}-${index}`;
  }

  if (isCanalLikeLockName(baseName)) {
    if (reference) {
      return `Lock ${reference}`;
    }

    if (osmId) {
      return `Lock ${osmId}`;
    }

    return `Lock ${index}`;
  }

  if (reference) {
    return `${baseName} (${reference})`;
  }

  if (osmId) {
    return `${baseName} (#${osmId})`;
  }

  return `${baseName} (${index})`;
}

function deduplicateById(features: LockFeature[]): LockFeature[] {
  const byId = new Map<string, LockFeature>();

  for (const feature of features) {
    const existing = byId.get(feature.properties.id);

    if (!existing) {
      byId.set(feature.properties.id, feature);
      continue;
    }

    byId.set(feature.properties.id, mergeFeature(existing, feature));
  }

  return [...byId.values()];
}

function mergeFeature(base: LockFeature, incoming: LockFeature): LockFeature {
  const sources = Array.from(
    new Set(`${base.properties.source},${incoming.properties.source}`.split(",").filter(Boolean)),
  );
  const mergedName = isGenericLockName(base.properties.name)
    ? incoming.properties.name
    : isGenericLockName(incoming.properties.name)
      ? base.properties.name
      : base.properties.name;

  return {
    ...base,
    properties: {
      ...base.properties,
      name: mergedName,
      waterway: sanitizeLockWaterway(base.properties.waterway || incoming.properties.waterway, mergedName),
      vhfChannel: base.properties.vhfChannel || incoming.properties.vhfChannel,
      phone: base.properties.phone || incoming.properties.phone,
      pccName: base.properties.pccName || incoming.properties.pccName,
      status: base.properties.status || incoming.properties.status,
      source: sources.join(","),
      dataQuality:
        base.properties.phone ||
        base.properties.vhfChannel ||
        incoming.properties.phone ||
        incoming.properties.vhfChannel ||
        sources.length > 1
          ? "verified"
          : base.properties.dataQuality,
      updatedAt: incoming.properties.updatedAt,
    },
  };
}

function mergeNearbyDuplicateNames(features: LockFeature[]): LockFeature[] {
  const kept: LockFeature[] = [];
  const removedIds = new Set<string>();

  for (const feature of features) {
    if (removedIds.has(feature.properties.id)) {
      continue;
    }

    let merged = feature;

    for (const candidate of kept) {
      if (
        !shouldMergeDuplicateLocks(candidate.properties.name, merged.properties.name, {
          leftWaterway: candidate.properties.waterway,
          rightWaterway: merged.properties.waterway,
        })
      ) {
        continue;
      }

      const distance = getDistanceMeters(merged.geometry.coordinates, candidate.geometry.coordinates);

      if (distance <= MERGE_DISTANCE_METERS) {
        const candidateIndex = kept.indexOf(candidate);
        kept[candidateIndex] = mergeFeature(candidate, merged);
        removedIds.add(merged.properties.id);
        merged = kept[candidateIndex];
        break;
      }
    }

    if (!removedIds.has(merged.properties.id)) {
      kept.push(merged);
    }
  }

  return kept;
}

function isMisclassifiedWeir(feature: LockFeature): boolean {
  const name = normalizeLockName(feature.properties.name);
  const waterway = normalizeLockName(feature.properties.waterway || "");
  return name.includes("weir") || waterway === "weir";
}

function pickDisplayBaseName(group: LockFeature[], fallback: string): string {
  const candidates = group
    .map((feature) => normalizeLockDisplayName(stripDisambiguationSuffix(feature.properties.name)))
    .filter((value) => value.length > 0 && !isGenericLockName(value));

  if (candidates.length > 0) {
    return candidates.sort((left, right) => right.length - left.length)[0];
  }

  const waterway = group
    .map((feature) => normalizeLockDisplayName(feature.properties.waterway || ""))
    .find((value) => value.length > 0 && !isGenericWaterwayTag(value));

  if (waterway) {
    return waterway;
  }

  return fallback;
}

function getDisambiguationGroupKey(feature: LockFeature): string {
  const name = normalizeLockDisplayName(stripDisambiguationSuffix(feature.properties.name)) || "Lock";

  if (isGenericLockName(name)) {
    const waterway = normalizeLockDisplayName(feature.properties.waterway || "");
    if (waterway && !isGenericWaterwayTag(waterway)) {
      return `__unnamed__::${waterway.toLowerCase()}`;
    }
    return `__unnamed__::${feature.properties.id}`;
  }

  return name.toLowerCase().replace(/\s+/g, " ").trim();
}

function disambiguateDuplicateLockNames(
  features: LockFeature[],
  tagById: Map<string, Record<string, string>> = new Map(),
): LockFeature[] {
  const normalizedFeatures = features.map((feature) => ({
    ...feature,
    properties: {
      ...feature.properties,
      name: stripDisambiguationSuffix(feature.properties.name),
    },
  }));

  const groups = new Map<string, LockFeature[]>();

  for (const feature of normalizedFeatures) {
    const key = getDisambiguationGroupKey(feature);
    const group = groups.get(key) || [];
    group.push(feature);
    groups.set(key, group);
  }

  const cleaned: LockFeature[] = [];

  for (const [groupKey, group] of groups) {
    const name = groupKey.startsWith("__unnamed__::")
      ? pickDisplayBaseName(group, "Lock")
      : pickDisplayBaseName(group, groupKey);
    if (group.length === 1) {
      const [feature] = group;
      const tags = tagById.get(feature.properties.id) || { name: feature.properties.name };

      if (shouldUseCanalLockNaming(name, feature, tags)) {
        cleaned.push({
          ...feature,
          properties: {
            ...feature.properties,
            name: resolveLockName(tags),
            waterway: name,
          },
        });
        continue;
      }

      cleaned.push({
        ...feature,
        properties: {
          ...feature.properties,
          name: resolveLockName(tags),
        },
      });
      continue;
    }

    const sortedGroup = sortFeatures(group);

    sortedGroup.forEach((feature, index) => {
      const tags = tagById.get(feature.properties.id);
      const useCanalNaming = shouldUseCanalLockNaming(name, feature, tags);

      cleaned.push({
        ...feature,
        properties: {
          ...feature.properties,
          name: buildDisambiguatedName(name, feature, index + 1, tags),
          waterway: useCanalNaming ? name : feature.properties.waterway,
        },
      });
    });
  }

  return cleaned.sort((left, right) => left.properties.name.localeCompare(right.properties.name));
}

function repairCorruptedLockFeature(feature: LockFeature): LockFeature {
  let { name, waterway } = feature.properties;
  name = stripDisambiguationSuffix(name);

  const lockOnBadCanal = name.match(/^Lock (\d+) — (Lock|lock_gate|canal)$/);
  if (lockOnBadCanal) {
    return {
      ...feature,
      properties: {
        ...feature.properties,
        name: "Lock",
        waterway: undefined,
      },
    };
  }

  if (waterway && (/^Lock \d+ — /.test(waterway) || isGenericWaterwayTag(waterway))) {
    const lockOnCanal = name.match(/^Lock (\d+) — (.+)$/);
    if (lockOnCanal && !isGenericWaterwayTag(lockOnCanal[2])) {
      waterway = lockOnCanal[2];
    } else if (isGenericWaterwayTag(waterway)) {
      waterway = undefined;
    }
  }

  const lockOnCanal = name.match(/^Lock (\d+) — (.+)$/);
  if (lockOnCanal) {
    const canalName = lockOnCanal[2];
    if (!isGenericWaterwayTag(canalName)) {
      return {
        ...feature,
        properties: {
          ...feature.properties,
          name,
          waterway: canalName,
        },
      };
    }

    return {
      ...feature,
      properties: {
        ...feature.properties,
        name: "Lock",
        waterway: undefined,
      },
    };
  }

  return {
    ...feature,
    properties: {
      ...feature.properties,
      name,
      waterway: sanitizeLockWaterway(waterway, name),
    },
  };
}

export function cleanLockFeatures(
  features: LockFeature[],
  tagById: Map<string, Record<string, string>> = new Map(),
): LockFeature[] {
  const unique = deduplicateById(features.map(repairCorruptedLockFeature).filter((feature) => !isMisclassifiedWeir(feature)));

  const renamed = unique.map((feature) => {
    const tags = tagById.get(feature.properties.id);
    const name = tags ? resolveLockName(tags) : normalizeLockDisplayName(feature.properties.name);

    return {
      ...feature,
      properties: {
        ...feature.properties,
        name: normalizeLockDisplayName(name),
      },
    };
  });

  const merged = mergeNearbyDuplicateNames(renamed);
  const disambiguated = disambiguateDuplicateLockNames(merged, tagById);
  return deduplicateById(
    disambiguated.map((feature) => ({
      ...feature,
      properties: {
        ...feature.properties,
        waterway: sanitizeLockWaterway(feature.properties.waterway, feature.properties.name),
      },
    })),
  );
}
