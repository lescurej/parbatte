import type { LockOperationalStatus } from "../types/lock";
import { translate, type Locale } from "../i18n/translations";

const OPERATIONAL_STATUS_KEYS: Record<LockOperationalStatus, `operationalStatus.${LockOperationalStatus}`> = {
  active: "operationalStatus.active",
  disused: "operationalStatus.disused",
  abandoned: "operationalStatus.abandoned",
  historic: "operationalStatus.historic",
  foreign: "operationalStatus.foreign",
  unverified: "operationalStatus.unverified",
  unknown: "operationalStatus.unknown",
};

const OPERATIONAL_STATUS_COLORS: Record<LockOperationalStatus, string> = {
  active: "#f97316",
  disused: "#94a3b8",
  abandoned: "#64748b",
  historic: "#a16207",
  foreign: "#9333ea",
  unverified: "#fdba74",
  unknown: "#cbd5e1",
};

const MAP_VISIBLE_LOCK_STATUSES = new Set<LockOperationalStatus>([
  "active",
  "unverified",
  "unknown",
]);

export function isLockVisibleOnMap(status?: LockOperationalStatus): boolean {
  return MAP_VISIBLE_LOCK_STATUSES.has(status ?? "active");
}

export function getOperationalStatusLabel(
  status: LockOperationalStatus | undefined,
  locale: Locale,
): string {
  const key = status ? OPERATIONAL_STATUS_KEYS[status] : OPERATIONAL_STATUS_KEYS.unknown;
  return translate(locale, key);
}

export function getOperationalStatusColor(status?: LockOperationalStatus): string {
  return status ? OPERATIONAL_STATUS_COLORS[status] : OPERATIONAL_STATUS_COLORS.unknown;
}

