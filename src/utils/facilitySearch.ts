import type { Locale } from "../i18n/translations";
import type { FacilityFeature, FacilityType } from "../types/facility";
import { isGenericFacilityName } from "./facilityDisplayName";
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
  "port",
  "pont",
  "halte",
]);

export const SEARCHABLE_FACILITY_TYPES = new Set<FacilityType>([
  "bridge",
  "terminal",
  "halt",
  "marina",
  "mooring",
  "berth",
]);

function isSearchableFacility(feature: FacilityFeature): boolean {
  if (!SEARCHABLE_FACILITY_TYPES.has(feature.properties.facilityType)) {
    return false;
  }

  if (
    (feature.properties.facilityType === "mooring" ||
      feature.properties.facilityType === "berth") &&
    isGenericFacilityName(feature.properties.name)
  ) {
    return false;
  }

  return true;
}

export type ScoredFacility = {
  feature: FacilityFeature;
  score: number;
};

export type FacilitySearchEntry = {
  feature: FacilityFeature;
  normalizedName: string;
  normalizedHaystack: string;
  tokens: string[];
};

export function buildFacilitySearchIndex(
  features: FacilityFeature[],
  locale: Locale = "fr",
): FacilitySearchEntry[] {
  const entries = features
    .filter(isSearchableFacility)
    .map((feature) => {
      const name = feature.properties.name;
      const waterway = feature.properties.waterway ?? "";
      const operator = feature.properties.operator ?? "";
      const address = feature.properties.address ?? "";
      const remark = feature.properties.remark ?? "";
      const normalizedName = normalizeLockName(name);
      const normalizedWaterway = normalizeLockName(waterway);
      const normalizedOperator = normalizeLockName(operator);
      const normalizedAddress = normalizeLockName(address);
      const normalizedRemark = normalizeLockName(remark);
      const tokens = [
        ...getSearchableTokens(name, STOP_WORDS),
        ...getSearchableTokens(waterway, STOP_WORDS),
        ...getSearchableTokens(operator, STOP_WORDS),
        ...getSearchableTokens(address, STOP_WORDS),
        ...getSearchableTokens(remark, STOP_WORDS),
      ];

      return {
        feature,
        normalizedName,
        normalizedHaystack: [
          normalizedName,
          normalizedWaterway,
          normalizedOperator,
          normalizedAddress,
          normalizedRemark,
        ]
          .filter(Boolean)
          .join(" "),
        tokens: [...new Set(tokens)],
      };
    });

  entries.sort((left, right) =>
    left.feature.properties.name.localeCompare(right.feature.properties.name, locale),
  );

  return entries;
}

export function searchFacilityIndex(
  index: FacilitySearchEntry[],
  query: string,
  locale: Locale = "fr",
): ScoredFacility[] {
  const trimmed = query.trim();

  if (!trimmed) {
    return [];
  }

  const normalizedQuery = normalizeLockName(trimmed);
  const queryTokens = getSearchableTokens(trimmed, STOP_WORDS);
  const results: ScoredFacility[] = [];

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
