import { translate, type Locale } from "../i18n/translations";
import type { FacilityType } from "../types/facility";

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

const BRIDGE_NAME_PATTERN = /^Bridge(?: (\S+))?(?:\s*—\s*(.+))?$/;
const GENERIC_PREFIX_PATTERN = /^(Facility|Marina|Mooring|Terminal|Berth)(?: (\S+))?(?:\s*—\s*(.+))?$/i;

const PREFIX_TO_TYPE: Record<string, FacilityType> = {
  marina: "marina",
  mooring: "mooring",
  terminal: "terminal",
  berth: "berth",
};

const BRIDGE_CATEGORY_KEYS = {
  aqueduct: "facility.bridgeCategory.aqueduct",
  viaduct: "facility.bridgeCategory.viaduct",
  movable: "facility.bridgeCategory.movable",
  drawbridge: "facility.bridgeCategory.drawbridge",
  cantilever: "facility.bridgeCategory.cantilever",
  boardwalk: "facility.bridgeCategory.boardwalk",
  culvert: "facility.bridgeCategory.culvert",
  covered: "facility.bridgeCategory.covered",
  construction: "facility.bridgeCategory.construction",
  canal: "facility.bridgeCategory.canal",
  trestle: "facility.bridgeCategory.trestle",
  bridge: "facility.bridgeCategory.bridge",
  yes: "facility.bridgeCategory.yes",
  low_water_crossing: "facility.bridgeCategory.lowWaterCrossing",
} as const;

type BridgeCategoryKey = keyof typeof BRIDGE_CATEGORY_KEYS;

function getTypeLabel(locale: Locale, facilityType: FacilityType): string {
  return translate(locale, `facility.type.${facilityType}`);
}

export function isGenericFacilityName(name: string): boolean {
  const normalized = name.trim().toLowerCase();
  return normalized.length === 0 || GENERIC_FACILITY_NAMES.has(normalized);
}

export function isGenericBridgeName(name: string): boolean {
  return isGenericFacilityName(name) || name.trim().toLowerCase() === "bridge";
}

function formatGenericLabel(
  label: string,
  reference?: string,
  suffix?: string,
): string {
  if (reference && suffix) {
    return `${label} ${reference} — ${suffix}`;
  }

  if (suffix) {
    return `${label} — ${suffix}`;
  }

  if (reference) {
    return `${label} ${reference}`;
  }

  return label;
}

function translateGenericPrefixName(
  locale: Locale,
  trimmed: string,
  facilityType: FacilityType,
): string | undefined {
  const match = trimmed.match(GENERIC_PREFIX_PATTERN);
  if (!match) {
    return undefined;
  }

  const prefix = match[1].toLowerCase();
  const reference = match[2];
  const suffix = match[3];
  const resolvedType = prefix === "facility" ? facilityType : PREFIX_TO_TYPE[prefix];

  if (!resolvedType) {
    return undefined;
  }

  return formatGenericLabel(getTypeLabel(locale, resolvedType), reference, suffix);
}

export function getFacilityDisplayName(
  locale: Locale,
  name: string | undefined,
  facilityType: FacilityType,
): string {
  const trimmed = name?.trim() ?? "";
  const typeLabel = getTypeLabel(locale, facilityType);

  if (facilityType === "bridge") {
    if (isGenericBridgeName(trimmed)) {
      return typeLabel;
    }

    const bridgeMatch = trimmed.match(BRIDGE_NAME_PATTERN);
    if (bridgeMatch) {
      return formatGenericLabel(
        typeLabel,
        bridgeMatch[1],
        bridgeMatch[2],
      );
    }
  }

  if (isGenericFacilityName(trimmed)) {
    return typeLabel;
  }

  const prefixedName = translateGenericPrefixName(locale, trimmed, facilityType);
  if (prefixedName) {
    return prefixedName;
  }

  if (!trimmed) {
    return typeLabel;
  }

  return trimmed;
}

export function getBridgeCategoryLabel(locale: Locale, category: string): string {
  const normalized = category.trim().toLowerCase() as BridgeCategoryKey;
  const key = BRIDGE_CATEGORY_KEYS[normalized];

  if (key) {
    return translate(locale, key);
  }

  return category;
}
