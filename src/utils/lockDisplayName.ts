import { translate, type Locale } from "../i18n/translations";

const NUMBERED_LOCK_PATTERN = /^Lock (\d+)(?:\s*—\s*(.+))?$/;

export function isGenericLockName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length === 0 || trimmed.toLowerCase() === "lock";
}

export function getLockDisplayName(locale: Locale, name?: string): string {
  const trimmed = name?.trim() ?? "";

  if (isGenericLockName(trimmed)) {
    return translate(locale, "lock.defaultName");
  }

  const numberedMatch = trimmed.match(NUMBERED_LOCK_PATTERN);
  if (numberedMatch) {
    const lockWord = translate(locale, "lock.defaultName");
    const number = numberedMatch[1];
    const suffix = numberedMatch[2];
    return suffix ? `${lockWord} ${number} — ${suffix}` : `${lockWord} ${number}`;
  }

  return trimmed;
}
