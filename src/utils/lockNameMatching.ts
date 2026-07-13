const ACCENT_MAP: Record<string, string> = {
  à: "a",
  â: "a",
  ä: "a",
  é: "e",
  è: "e",
  ê: "e",
  ë: "e",
  î: "i",
  ï: "i",
  ô: "o",
  ö: "o",
  ù: "u",
  û: "u",
  ü: "u",
  ÿ: "y",
  ç: "c",
  œ: "oe",
  æ: "ae",
};

const STOP_WORDS = new Set(["de", "du", "des", "la", "le", "les", "d", "l", "no", "n"]);

const GENERIC_VNF_PHONE_DIGITS = new Set(["0800863000", "0800519665"]);

function extractLockNumber(value: string): number | undefined {
  const match = value.match(/(?:ecluse|ecluses|lock)\s+n[°o.]?\s*(\d+)/i) ?? value.match(/\bn[°o.]?\s*(\d+)/i);
  if (!match) {
    return undefined;
  }

  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function isGenericLockPhone(phone?: string): boolean {
  const digits = phone?.replace(/\D/g, "");
  return Boolean(digits && GENERIC_VNF_PHONE_DIGITS.has(digits));
}

export function stripGenericLockPhone(phone?: string): string | undefined {
  return isGenericLockPhone(phone) ? undefined : phone;
}

function getWaterwayTokens(value: string): string[] {
  return normalizeLockName(value)
    .split(" ")
    .filter((token) => token.length >= 3 && !STOP_WORDS.has(token));
}

export function lockNumbersConflict(lockName: string, contactName: string): boolean {
  const lockNumber = extractLockNumber(lockName);
  const contactNumber = extractLockNumber(contactName);

  return lockNumber !== undefined && contactNumber !== undefined && lockNumber !== contactNumber;
}

function isGenericLockLabel(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length === 0 || trimmed === "Lock";
}

export function shouldMergeDuplicateLocks(
  leftName: string,
  rightName: string,
  options?: { leftWaterway?: string; rightWaterway?: string },
): boolean {
  if (isGenericLockLabel(leftName) || isGenericLockLabel(rightName)) {
    const namedLock = isGenericLockLabel(leftName) ? rightName : leftName;
    const genericLock = isGenericLockLabel(leftName) ? leftName : rightName;

    if (isGenericLockLabel(namedLock)) {
      return true;
    }

    return !lockNumbersConflict(namedLock, genericLock);
  }

  if (lockNumbersConflict(leftName, rightName)) {
    return false;
  }

  if (waterwaysConflict(options?.leftWaterway, options?.rightWaterway)) {
    return false;
  }

  const normalizedLeft = normalizeLockName(leftName);
  const normalizedRight = normalizeLockName(rightName);

  if (normalizedLeft && normalizedRight && normalizedLeft === normalizedRight) {
    return true;
  }

  return (
    scoreLockNameMatch(leftName, rightName, {
      waterway: options?.leftWaterway,
      contactWaterway: options?.rightWaterway,
    }) >= 85
  );
}

function waterwaysConflict(lockWaterway?: string, contactWaterway?: string): boolean {
  if (!lockWaterway || !contactWaterway) {
    return false;
  }

  const lockTokens = getWaterwayTokens(lockWaterway);
  const contactTokens = getWaterwayTokens(contactWaterway);

  if (lockTokens.length === 0 || contactTokens.length === 0) {
    return false;
  }

  return !lockTokens.some((token) => contactTokens.includes(token));
}

export function normalizeLockName(value: string): string {
  let normalized = value.trim().toLowerCase().replaceAll("’", "'");

  for (const [accented, plain] of Object.entries(ACCENT_MAP)) {
    normalized = normalized.replaceAll(accented, plain);
  }

  normalized = normalized
    .replace(/\([^)]*\)/g, " ")
    .replace(/ancienne\s+/g, " ")
    .replace(/(?:ecluse|ecluses)\s+n[°o.]?\s*\d+(?:\s*[-/]\s*\d+)?\s+(?:de\s+|d'|a\s+|à\s+)?/g, " ")
    .replace(/(?:no|n[°o.])\s*\d+(?:\s*[-/]\s*\d+)?\s+(?:de\s+|d'|a\s+|à\s+)?/gi, " ")
    .replace(/ecluse\s+n°\s*\d+\s+d'/g, " ")
    .replace(/ecluse\s+n°\s*\d+\s+de\s+/g, " ")
    .replace(/ecluse\s+(?:de\s+|d'|n°\s*\d+\s+de\s+|n°\s*\d+\s+)?/g, " ")
    .replace(/ecluses\s+(?:de\s+|d'|n°\s*\d+\s+de\s+|n°\s*\d+\s+)?/g, " ")
    .replace(/prise\s+d'eau\s+(?:de\s+|d'|n°\s*\d+\s+de\s+)?/g, " ")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return normalized;
}

function getTokens(value: string): string[] {
  return normalizeLockName(value)
    .split(" ")
    .filter((token) => token.length > 2 && !STOP_WORDS.has(token));
}

function scoreLockNameMatch(
  lockName: string,
  contactName: string,
  options?: { waterway?: string; contactWaterway?: string },
): number {
  if (lockNumbersConflict(lockName, contactName)) {
    return 0;
  }

  if (waterwaysConflict(options?.waterway, options?.contactWaterway)) {
    return 0;
  }

  const normalizedLock = normalizeLockName(lockName);
  const normalizedContact = normalizeLockName(contactName);

  if (!normalizedLock || !normalizedContact) {
    return 0;
  }

  if (normalizedLock === normalizedContact) {
    return 100;
  }

  if (normalizedLock.includes(normalizedContact) || normalizedContact.includes(normalizedLock)) {
    const shorter = Math.min(normalizedLock.length, normalizedContact.length);
    const longer = Math.max(normalizedLock.length, normalizedContact.length);
    if (shorter / longer >= 0.55) {
      return 92;
    }
  }

  const lockTokens = getTokens(lockName);
  const contactTokens = getTokens(contactName);

  if (lockTokens.length === 0 || contactTokens.length === 0) {
    return 0;
  }

  const sharedTokens = contactTokens.filter((token) => lockTokens.includes(token));

  if (sharedTokens.length === 0) {
    return 0;
  }

  const contactCoverage = sharedTokens.length / contactTokens.length;
  const lockCoverage = sharedTokens.length / lockTokens.length;
  const longestSharedToken = Math.max(...sharedTokens.map((token) => token.length));

  if (longestSharedToken < 4 && normalizedLock !== normalizedContact) {
    return 0;
  }

  if (normalizedContact.length < normalizedLock.length * 0.45 && contactCoverage < 1) {
    return 0;
  }

  let score = Math.round(contactCoverage * 70 + lockCoverage * 30);

  if (options?.waterway && options.contactWaterway) {
    const lockWaterway = normalizeLockName(options.waterway);
    const contactWaterway = normalizeLockName(options.contactWaterway);
    if (lockWaterway && contactWaterway && (lockWaterway.includes(contactWaterway) || contactWaterway.includes(lockWaterway))) {
      score += 8;
    }
  }

  return Math.min(score, 100);
}

export function getContactMatchScore(
  lockName: string,
  contact: { name: string; names?: string[]; waterwayHint?: string },
  lockWaterway?: string,
): number {
  const aliases = [contact.name, ...(contact.names || [])];
  return Math.max(
    ...aliases.map((alias) =>
      scoreLockNameMatch(lockName, alias, {
        waterway: lockWaterway,
        contactWaterway: contact.waterwayHint,
      }),
    ),
  );
}
