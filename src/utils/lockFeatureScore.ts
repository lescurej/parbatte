import type { LockProperties } from "../types/lock";
import { normalizeLockProperties } from "./normalizeLocks";

function getLockFeatureScore(properties: Record<string, unknown>): number {
  const normalized: LockProperties = normalizeLockProperties(properties);
  let score = 0;

  if (normalized.name !== "Lock") {
    score += 100;
  }

  if (normalized.vhfChannel) {
    score += 20;
  }

  if (normalized.phone) {
    score += 20;
  }

  if (normalized.pccName) {
    score += 10;
  }

  if (normalized.waterway && normalized.waterway !== "lock_gate") {
    score += 5;
  }

  if (normalized.operationalStatus === "unverified") {
    score -= 50;
  }

  if (normalized.name === "Lock" && normalized.waterway === "lock_gate") {
    score -= 100;
  }

  return score;
}

export function pickBestLockFeature<T extends { properties?: Record<string, unknown> }>(
  features: T[],
): T | undefined {
  if (features.length === 0) {
    return undefined;
  }

  return features.reduce((best, feature) =>
    getLockFeatureScore(feature.properties ?? {}) >= getLockFeatureScore(best.properties ?? {})
      ? feature
      : best,
  );
}
