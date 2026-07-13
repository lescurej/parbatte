import type { PlaceSearchResult } from "./geocodeSearch";

export type SearchHistoryEntry = {
  kind: "lock" | "facility" | "place";
  id: string;
  title: string;
  subtitle?: string;
  facilityType?: string;
  place?: PlaceSearchResult;
};

const STORAGE_KEY = "parbatte-search-history";
const MAX_HISTORY_ENTRIES = 10;

function isSearchHistoryEntry(value: unknown): value is SearchHistoryEntry {
  if (!value || typeof value !== "object") {
    return false;
  }

  const entry = value as Partial<SearchHistoryEntry>;

  return (
    (entry.kind === "lock" || entry.kind === "facility" || entry.kind === "place") &&
    typeof entry.id === "string" &&
    entry.id.length > 0 &&
    typeof entry.title === "string" &&
    entry.title.length > 0
  );
}

export function loadSearchHistory(): SearchHistoryEntry[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return [];
    }

    const parsed = JSON.parse(stored) as unknown;

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isSearchHistoryEntry).slice(0, MAX_HISTORY_ENTRIES);
  } catch {
    return [];
  }
}

export function persistSearchHistory(entries: SearchHistoryEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_HISTORY_ENTRIES)));
  } catch {
    return;
  }
}

export function getSearchHistoryKey(entry: Pick<SearchHistoryEntry, "kind" | "id">): string {
  return `${entry.kind}-${entry.id}`;
}

export function addSearchHistoryEntry(
  entries: SearchHistoryEntry[],
  entry: SearchHistoryEntry,
): SearchHistoryEntry[] {
  const entryKey = getSearchHistoryKey(entry);
  const withoutDuplicate = entries.filter((current) => getSearchHistoryKey(current) !== entryKey);

  return [entry, ...withoutDuplicate].slice(0, MAX_HISTORY_ENTRIES);
}

export function pushSearchHistoryEntry(entry: SearchHistoryEntry): SearchHistoryEntry[] {
  const next = addSearchHistoryEntry(loadSearchHistory(), entry);
  persistSearchHistory(next);
  return next;
}

export function clearSearchHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
}
