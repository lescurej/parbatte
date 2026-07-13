const LOCK_NAME_PATTERN = /écluse|ecluse|lock|sluis|gate|schleuse/i;
const CANAL_NAME_PATTERN = /canal|rivière|riviere|fleuve|sambre|rhône|rhone|seine|marne|oise|moselle|escaut|durance|garonne|canalisée|canalisee/i;
const WATERWAY_NAME_PATTERN = /bealera|acequia|naviglio|graft|leat|mill\s*race|bief|rigole|rec\s*des/i;
const GENERIC_WATERWAY_TAGS = new Set(["canal", "river", "stream", "ditch", "drain", "lock_gate", "lock"]);

function cleanValue(value: string | undefined): string {
  return value?.trim() || "";
}

export function isNumericLockName(name: string): boolean {
  return /^\d+([.,]\d+)?$/.test(name.trim());
}

export function isGenericLockName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length === 0 || trimmed === "Lock";
}

export function isCanalLikeLockName(name: string): boolean {
  const trimmed = name.trim();
  if (!trimmed || isGenericLockName(trimmed) || isNumericLockName(trimmed)) {
    return false;
  }

  if (LOCK_NAME_PATTERN.test(trimmed)) {
    return false;
  }

  return CANAL_NAME_PATTERN.test(trimmed) || trimmed.includes(" - ") || trimmed.includes(" du ");
}

export function getLockReference(tags: Record<string, string>): string {
  return cleanValue(
    tags.ref ||
      tags.lock_ref ||
      tags["seamark:ref"] ||
      tags["lock:ref"] ||
      tags.locode ||
      tags["seamark:lock_ref"],
  );
}

export function extractOsmNumericId(id: string): string {
  const match = id.match(/(\d+)\s*$/);
  return match?.[1] || "";
}

export function isGenericWaterwayTag(value?: string): boolean {
  if (!value) {
    return true;
  }

  return GENERIC_WATERWAY_TAGS.has(value.trim().toLowerCase());
}

export function isWaterwayNameUsedAsLockName(name: string, tags: Record<string, string> = {}): boolean {
  const trimmed = name.trim();

  if (!trimmed || isGenericLockName(trimmed) || isNumericLockName(trimmed)) {
    return false;
  }

  if (LOCK_NAME_PATTERN.test(trimmed)) {
    return false;
  }

  if (isCanalLikeLockName(trimmed) || WATERWAY_NAME_PATTERN.test(trimmed)) {
    return true;
  }

  if (cleanValue(tags.lock_name)) {
    return false;
  }

  if (tags.lock === "yes" || tags.waterway === "lock_gate") {
    return isGenericWaterwayTag(tags.waterway) || isGenericWaterwayTag(tags.canal);
  }

  return false;
}

function isLockNameLikeWaterway(waterway: string, lockName?: string): boolean {
  const normalizedWaterway = waterway.trim().toLowerCase();
  const normalizedName = lockName?.trim().toLowerCase() || "";

  if (LOCK_NAME_PATTERN.test(normalizedWaterway)) {
    return true;
  }

  if (normalizedName && normalizedWaterway === normalizedName) {
    return true;
  }

  return false;
}

export function sanitizeLockWaterway(
  waterway: string | undefined,
  lockName: string,
): string | undefined {
  if (!waterway || isGenericWaterwayTag(waterway) || isLockNameLikeWaterway(waterway, lockName)) {
    return undefined;
  }

  return waterway;
}

export function resolveLockWaterway(tags: Record<string, string>): string | undefined {
  const canal = cleanValue(tags.canal);
  const waterway = cleanValue(tags.waterway);
  const name = cleanValue(tags.name);
  const lockName = cleanValue(tags.lock_name) || name;

  if (canal && !isGenericWaterwayTag(canal) && !isLockNameLikeWaterway(canal, lockName)) {
    return canal;
  }

  if (waterway && !isGenericWaterwayTag(waterway) && !isLockNameLikeWaterway(waterway, lockName)) {
    return waterway;
  }

  if (name && isWaterwayNameUsedAsLockName(name, tags) && !isLockNameLikeWaterway(name, lockName)) {
    return name;
  }

  return undefined;
}

export function normalizeLockDisplayName(name: string): string {
  return name.replace(/\s+/g, " ").trim();
}

export function resolveLockName(tags: Record<string, string>): string {
  const lockName = cleanValue(tags.lock_name);
  const name = cleanValue(tags.name);
  const reference = getLockReference(tags);

  if (lockName && !isCanalLikeLockName(lockName) && !isNumericLockName(lockName)) {
    return normalizeLockDisplayName(lockName);
  }

  if (name && isWaterwayNameUsedAsLockName(name, tags)) {
    if (reference) {
      return `Lock ${reference}`;
    }

    return "Lock";
  }

  if (name && LOCK_NAME_PATTERN.test(name) && !isNumericLockName(name)) {
    return normalizeLockDisplayName(name);
  }

  if (reference) {
    if (isCanalLikeLockName(name) || isCanalLikeLockName(lockName)) {
      return `Lock ${reference}`;
    }

    if (isNumericLockName(name)) {
      return `Lock ${reference}`;
    }

    if (name && !isGenericLockName(name)) {
      return normalizeLockDisplayName(`${name} (${reference})`);
    }

    return `Lock ${reference}`;
  }

  if (name && isNumericLockName(name)) {
    return `Lock ${name}`;
  }

  if (name && !isGenericLockName(name)) {
    return normalizeLockDisplayName(name);
  }

  if (lockName && !isGenericLockName(lockName)) {
    return normalizeLockDisplayName(lockName);
  }

  return "Lock";
}
