import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "../i18n/useI18n";
import type { TranslationKey } from "../i18n/translations";
import type { FacilityFeature } from "../types/facility";
import type { LockFeature } from "../types/lock";
import { searchFacilityIndex, type FacilitySearchEntry } from "../utils/facilitySearch";
import { searchPlaces, type PlaceSearchResult } from "../utils/geocodeSearch";
import { getFacilityDisplayName } from "../utils/facilityDisplayName";
import { getLockDisplayName } from "../utils/lockDisplayName";
import { searchLockIndex, type LockSearchEntry } from "../utils/lockSearch";
import {
  clearSearchHistory,
  loadSearchHistory,
  pushSearchHistoryEntry,
  type SearchHistoryEntry,
} from "../utils/searchHistory";

const LOCAL_RESULT_LIMIT = 12;
const PLACE_RESULT_LIMIT = 8;
const GEOCODE_DEBOUNCE_MS = 400;
const MIN_GEOCODE_LENGTH = 2;

type SearchPanelProps = {
  lockIndex: LockSearchEntry[];
  facilityIndex: FacilitySearchEntry[];
  locksLoading: boolean;
  facilitiesLoading: boolean;
  onClose: () => void;
  onSelectLock: (feature: LockFeature) => void;
  onSelectFacility: (feature: FacilityFeature) => void;
  onSelectPlace: (place: PlaceSearchResult) => void;
};

type LocalLockResult = {
  kind: "lock";
  id: string;
  title: string;
  subtitle?: string;
  score: number;
  feature: LockFeature;
};

type LocalFacilityResult = {
  kind: "facility";
  id: string;
  title: string;
  subtitle?: string;
  score: number;
  feature: FacilityFeature;
  typeKey: TranslationKey;
};

type PlaceResultItem = {
  kind: "place";
  id: string;
  title: string;
  subtitle?: string;
  score: number;
  place: PlaceSearchResult;
  typeKey: TranslationKey;
};

type SearchResultItem = LocalLockResult | LocalFacilityResult | PlaceResultItem;

function getFacilityTypeKey(facilityType: FacilityFeature["properties"]["facilityType"]): TranslationKey {
  return `facility.type.${facilityType}` as TranslationKey;
}

function getPlaceTypeKey(placeType: PlaceSearchResult["placeType"]): TranslationKey {
  if (placeType === "city") {
    return "search.type.city";
  }

  if (placeType === "street") {
    return "search.type.street";
  }

  if (placeType === "place") {
    return "search.type.place";
  }

  return "search.type.address";
}

function getHistoryTypeKey(entry: SearchHistoryEntry): TranslationKey {
  if (entry.kind === "lock") {
    return "search.type.lock";
  }

  if (entry.kind === "facility" && entry.facilityType) {
    return `facility.type.${entry.facilityType}` as TranslationKey;
  }

  if (entry.kind === "place" && entry.place) {
    return getPlaceTypeKey(entry.place.placeType);
  }

  return "search.type.place";
}

export default function SearchPanel({
  lockIndex,
  facilityIndex,
  locksLoading,
  facilitiesLoading,
  onClose,
  onSelectLock,
  onSelectFacility,
  onSelectPlace,
}: SearchPanelProps) {
  const { locale, t } = useI18n();
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<PlaceSearchResult[]>([]);
  const [history, setHistory] = useState<SearchHistoryEntry[]>(loadSearchHistory);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const geocodeRequestRef = useRef(0);

  const saveToHistory = useCallback((entry: SearchHistoryEntry) => {
    setHistory(pushSearchHistoryEntry(entry));
  }, []);

  const visibleHistory = useMemo(() => {
    const trimmed = query.trim().toLowerCase();

    if (!trimmed) {
      return history;
    }

    return history.filter((entry) => {
      const haystack = [entry.title, entry.subtitle].filter(Boolean).join(" ").toLowerCase();
      return haystack.includes(trimmed);
    });
  }, [history, query]);

  const localResults = useMemo<SearchResultItem[]>(() => {
    const trimmed = query.trim();

    if (!trimmed) {
      return [];
    }

    const lockResults: LocalLockResult[] = searchLockIndex(lockIndex, trimmed, locale)
      .slice(0, LOCAL_RESULT_LIMIT)
      .map(({ feature, score }) => ({
        kind: "lock",
        id: feature.properties.id,
        title: getLockDisplayName(locale, feature.properties.name),
        subtitle:
          feature.properties.waterway && feature.properties.waterway !== "lock_gate"
            ? feature.properties.waterway
            : undefined,
        score,
        feature,
      }));

    const facilityResults: LocalFacilityResult[] = searchFacilityIndex(facilityIndex, trimmed, locale)
      .slice(0, LOCAL_RESULT_LIMIT)
      .map(({ feature, score }) => ({
        kind: "facility",
        id: feature.properties.id,
        title: getFacilityDisplayName(locale, feature.properties.name, feature.properties.facilityType),
        subtitle: feature.properties.waterway,
        score,
        feature,
        typeKey: getFacilityTypeKey(feature.properties.facilityType),
      }));

    return [...lockResults, ...facilityResults]
      .sort((left, right) => right.score - left.score)
      .slice(0, LOCAL_RESULT_LIMIT);
  }, [facilityIndex, locale, lockIndex, query, t]);

  const placeResults = useMemo<PlaceResultItem[]>(
    () =>
      places.slice(0, PLACE_RESULT_LIMIT).map((place) => ({
        kind: "place",
        id: place.id,
        title: place.name,
        subtitle: place.subtitle,
        score: place.score,
        place,
        typeKey: getPlaceTypeKey(place.placeType),
      })),
    [places],
  );

  const results = useMemo(
    () => [...localResults, ...placeResults].sort((left, right) => right.score - left.score),
    [localResults, placeResults],
  );

  const isLoading = locksLoading || facilitiesLoading || isGeocoding;
  const trimmedQuery = query.trim();
  const showHistory = visibleHistory.length > 0;
  const showResults = trimmedQuery.length > 0;
  const showEmpty = showResults && !isLoading && results.length === 0;

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const trimmed = query.trim();

    if (trimmed.length < MIN_GEOCODE_LENGTH) {
      return;
    }

    const requestId = geocodeRequestRef.current + 1;
    geocodeRequestRef.current = requestId;

    const controller = new AbortController();

    const timeout = window.setTimeout(() => {
      setIsGeocoding(true);
      void searchPlaces(trimmed, locale, controller.signal)
        .then((nextPlaces) => {
          if (geocodeRequestRef.current !== requestId) {
            return;
          }

          setPlaces(nextPlaces);
        })
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") {
            return;
          }

          if (geocodeRequestRef.current !== requestId) {
            return;
          }

          setPlaces([]);
        })
        .finally(() => {
          if (geocodeRequestRef.current === requestId) {
            setIsGeocoding(false);
          }
        });
    }, GEOCODE_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [locale, query]);

  const handleSelect = (item: SearchResultItem) => {
    if (item.kind === "lock") {
      saveToHistory({
        kind: "lock",
        id: item.id,
        title: item.title,
        subtitle: item.subtitle,
      });
      onSelectLock(item.feature);
      return;
    }

    if (item.kind === "facility") {
      saveToHistory({
        kind: "facility",
        id: item.id,
        title: item.title,
        subtitle: item.subtitle,
        facilityType: item.feature.properties.facilityType,
      });
      onSelectFacility(item.feature);
      return;
    }

    saveToHistory({
      kind: "place",
      id: item.id,
      title: item.title,
      subtitle: item.subtitle,
      place: item.place,
    });
    onSelectPlace(item.place);
  };

  const handleHistorySelect = (entry: SearchHistoryEntry) => {
    if (entry.kind === "lock") {
      const match = lockIndex.find((item) => item.feature.properties.id === entry.id);

      if (match) {
        saveToHistory(entry);
        onSelectLock(match.feature);
      }

      return;
    }

    if (entry.kind === "facility") {
      const match = facilityIndex.find((item) => item.feature.properties.id === entry.id);

      if (match) {
        saveToHistory(entry);
        onSelectFacility(match.feature);
      }

      return;
    }

    if (entry.place) {
      saveToHistory(entry);
      onSelectPlace(entry.place);
    }
  };

  const handleClearHistory = () => {
    clearSearchHistory();
    setHistory([]);
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);

    if (value.trim().length < MIN_GEOCODE_LENGTH) {
      geocodeRequestRef.current += 1;
      setPlaces([]);
      setIsGeocoding(false);
    }
  };

  return (
    <div className="search-overlay" onClick={onClose}>
      <section
        className="search-panel"
        role="dialog"
        aria-modal="true"
        aria-label={t("search.open")}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="search-panel-toolbar">
          <input
            ref={inputRef}
            className="search-panel-input"
            type="search"
            value={query}
            placeholder={t("search.mapPlaceholder")}
            aria-label={t("search.mapPlaceholder")}
            onChange={(event) => handleQueryChange(event.target.value)}
          />
          <button
            className="search-panel-close"
            type="button"
            aria-label={t("search.close")}
            onClick={onClose}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="search-panel-status-row">
          <p className="search-panel-status">
            {isLoading
              ? t("search.searching")
              : showResults
                ? t("search.mapResults", { count: results.length })
                : showHistory
                  ? t("search.history")
                  : t("search.mapHint")}
          </p>
          {showHistory ? (
            <button
              className="search-panel-history-clear"
              type="button"
              onClick={handleClearHistory}
            >
              {t("search.historyClear")}
            </button>
          ) : null}
        </div>

        <div className="search-panel-results">
          {showHistory ? (
            <div className="search-panel-section">
              {!showResults ? (
                <p className="search-panel-section-label">{t("search.history")}</p>
              ) : null}
              {visibleHistory.map((entry) => (
                <button
                  key={`history-${entry.kind}-${entry.id}`}
                  className="search-panel-item search-panel-item-history"
                  type="button"
                  onClick={() => handleHistorySelect(entry)}
                >
                  <span className="search-panel-item-main">
                    <strong>{entry.title}</strong>
                    {entry.subtitle ? (
                      <span className="search-panel-item-subtitle">{entry.subtitle}</span>
                    ) : null}
                  </span>
                  <span className="search-panel-item-type">{t(getHistoryTypeKey(entry))}</span>
                </button>
              ))}
            </div>
          ) : null}

          {showResults ? (
            <div className="search-panel-section">
              {showEmpty ? (
                <p className="search-panel-empty">{t("search.noResults")}</p>
              ) : (
                results.map((item) => (
                  <button
                    key={`${item.kind}-${item.id}`}
                    className="search-panel-item"
                    type="button"
                    onClick={() => handleSelect(item)}
                  >
                    <span className="search-panel-item-main">
                      <strong>{item.title}</strong>
                      {item.subtitle && (
                        <span className="search-panel-item-subtitle">{item.subtitle}</span>
                      )}
                    </span>
                    <span className="search-panel-item-type">
                      {item.kind === "lock" ? t("search.type.lock") : t(item.typeKey)}
                    </span>
                  </button>
                ))
              )}
            </div>
          ) : null}

          {!showHistory && !showResults ? (
            <p className="search-panel-empty">{t("search.mapHint")}</p>
          ) : null}
        </div>
      </section>
    </div>
  );
}
