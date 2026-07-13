const PK_NAME_PATTERN = /(?:^|\b)pk[\s.:_-]*(\d+(?:[.,]\d+)?)/i;
const PK_NUMBER_PATTERN = /^(\d+(?:[.,]\d+)?)$/;

function normalizeNumber(value: string): number | null {
  const normalized = value.trim().replace(",", ".");
  const parsed = Number.parseFloat(normalized);

  return Number.isFinite(parsed) ? parsed : null;
}

export function parseMilestonePkFromName(name: string): number | null {
  const match = name.match(PK_NAME_PATTERN);

  if (!match?.[1]) {
    return null;
  }

  return normalizeNumber(match[1]);
}

export function parseMilestonePkFromTags(tags: Record<string, string>): number | null {
  const candidates = [
    tags.distance,
    tags["river:waterway_distance"],
    tags["seamark:distance_mark:distance"],
    tags["seamark:distance_mark:distance_value"],
    tags.ref,
    tags.name,
  ];

  for (const candidate of candidates) {
    if (!candidate) {
      continue;
    }

    const fromName = parseMilestonePkFromName(candidate);

    if (fromName !== null) {
      return fromName;
    }

    const direct = normalizeNumber(candidate);

    if (direct !== null && PK_NUMBER_PATTERN.test(candidate.trim())) {
      return direct;
    }
  }

  return null;
}

export function parseHectometricPk(value: string | undefined): number | null {
  if (!value?.trim()) {
    return null;
  }

  const fromName = parseMilestonePkFromName(value);

  if (fromName !== null) {
    return fromName;
  }

  const normalized = value.trim().replace(",", ".");
  const numeric = normalizeNumber(normalized);

  if (numeric === null) {
    return null;
  }

  if (normalized.includes(".")) {
    return numeric;
  }

  if (numeric >= 1000) {
    return numeric / 10;
  }

  return numeric;
}

export function formatMilestoneLabel(pk: number): string {
  if (Number.isInteger(pk)) {
    return String(pk);
  }

  return pk.toFixed(1).replace(/\.0$/, "");
}
