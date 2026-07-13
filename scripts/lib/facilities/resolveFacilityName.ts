const GENERIC_FACILITY_NAMES = new Set([
  "facility",
  "bridge",
  "mooring",
  "terminal",
  "marina",
  "berth",
  "halte",
]);

const HALTE_NAME_PATTERN = /\bhalte\b|\bhalte\s+nautique\b|\bhalte\s+fluviale\b/i;

export function isGenericFacilityName(name: string): boolean {
  const normalized = name.trim().toLowerCase();
  return normalized.length === 0 || GENERIC_FACILITY_NAMES.has(normalized);
}

export function isHaltName(name: string, remark?: string): boolean {
  return HALTE_NAME_PATTERN.test(name) || Boolean(remark && HALTE_NAME_PATTERN.test(remark));
}

export function buildFacilityId(baseId: string, facilityType: string): string {
  return `${baseId}#${facilityType}`;
}

export function resolveFacilityName(
  tags: Record<string, string>,
  facilityType: string,
  fallback = "Facility",
): string {
  const candidates = [
    tags.name,
    tags["seamark:name"],
    tags.ref,
    tags["seamark:ref"],
    tags.operator,
    tags["addr:street"],
  ]
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value));

  for (const candidate of candidates) {
    if (!isGenericFacilityName(candidate)) {
      return candidate;
    }
  }

  const ref = tags.ref || tags["seamark:ref"];
  if (ref) {
    const label = facilityType === "bridge" ? "Bridge" : "Facility";
    return `${label} ${ref}`;
  }

  const waterway = tags.waterway || tags.canal;
  if (waterway && facilityType === "bridge") {
    return `Bridge — ${waterway}`;
  }

  return fallback;
}

export function resolveBridgeName(tags: Record<string, string>): string {
  return resolveFacilityName(tags, "bridge", "Bridge");
}
