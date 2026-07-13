import type { Locale } from "../i18n/translations";
import type { LockFeature } from "../types/lock";
import { normalizeLockName } from "./lockNameMatching";
import {
  compareSearchResults,
  getSearchableTokens,
  scoreSearchEntry,
} from "./searchMatching";

const STOP_WORDS = new Set([
  "de",
  "du",
  "des",
  "la",
  "le",
  "les",
  "d",
  "l",
  "no",
  "n",
  "ecluse",
  "ecluses",
]);

export type ScoredLock = {
  feature: LockFeature;
  score: number;
};

export type LockSearchEntry = {
  feature: LockFeature;
  normalizedName: string;
  normalizedHaystack: string;
  tokens: string[];
};

export function buildLockSearchIndex(
  features: LockFeature[],
  locale: Locale = "fr",
): LockSearchEntry[] {
  const entries = features.map((feature) => {
    const name = feature.properties.name;
    const waterway = feature.properties.waterway ?? "";
    const pccName = feature.properties.pccName ?? "";
    const normalizedName = normalizeLockName(name);
    const normalizedWaterway = normalizeLockName(waterway);
    const normalizedPccName = normalizeLockName(pccName);
    const tokens = [
      ...getSearchableTokens(name, STOP_WORDS),
      ...getSearchableTokens(waterway, STOP_WORDS),
      ...getSearchableTokens(pccName, STOP_WORDS),
    ];

    return {
      feature,
      normalizedName,
      normalizedHaystack: [normalizedName, normalizedWaterway, normalizedPccName].filter(Boolean).join(" "),
      tokens: [...new Set(tokens)],
    };
  });

  entries.sort((left, right) =>
    left.feature.properties.name.localeCompare(right.feature.properties.name, locale),
  );

  return entries;
}

export function searchLockIndex(
  index: LockSearchEntry[],
  query: string,
  locale: Locale = "fr",
): ScoredLock[] {
  const trimmed = query.trim();

  if (!trimmed) {
    return index.map((entry) => ({ feature: entry.feature, score: 100 }));
  }

  const normalizedQuery = normalizeLockName(trimmed);
  const queryTokens = getSearchableTokens(trimmed, STOP_WORDS);
  const results: ScoredLock[] = [];

  for (const entry of index) {
    const score = scoreSearchEntry(entry, normalizedQuery, queryTokens);

    if (score >= 35) {
      results.push({ feature: entry.feature, score });
    }
  }

  return results.sort((left, right) =>
    compareSearchResults(
      { score: left.score, name: left.feature.properties.name },
      { score: right.score, name: right.feature.properties.name },
      locale,
    ),
  );
}
