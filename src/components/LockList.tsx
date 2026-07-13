import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "../i18n/useI18n";
import type { LockFeature } from "../types/lock";
import { getOperationalStatusColor, getOperationalStatusLabel } from "../utils/operationalStatus";
import { getLockDisplayName } from "../utils/lockDisplayName";
import { searchLockIndex, type LockSearchEntry } from "../utils/lockSearch";

const ROW_HEIGHT = 58;
const OVERSCAN = 8;

type LockListProps = {
  locks: LockFeature[];
  searchIndex: LockSearchEntry[];
  isLoading: boolean;
  onSelectLock: (feature: LockFeature) => void;
};

export default function LockList({
  locks,
  searchIndex,
  isLoading,
  onSelectLock,
}: LockListProps) {
  const { locale, t } = useI18n();
  const [query, setQuery] = useState("");
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = listRef.current;
    if (!element) {
      return;
    }

    const updateHeight = () => setViewportHeight(element.clientHeight);
    updateHeight();

    const observer = new ResizeObserver(updateHeight);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const results = useMemo(() => searchLockIndex(searchIndex, query, locale), [locale, query, searchIndex]);

  const viewportHeightValue = viewportHeight || 480;
  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const visibleCount = Math.ceil(viewportHeightValue / ROW_HEIGHT) + OVERSCAN * 2;
  const endIndex = Math.min(results.length, startIndex + visibleCount);
  const visibleResults = results.slice(startIndex, endIndex);
  const totalHeight = results.length * ROW_HEIGHT;
  const offsetY = startIndex * ROW_HEIGHT;

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setScrollTop(0);

    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
  };

  return (
    <section className="lock-list">
      <div className="lock-list-toolbar">
        <input
          className="lock-list-search"
          type="search"
          value={query}
          placeholder={t("search.placeholder")}
          aria-label={t("search.placeholder")}
          onChange={(event) => handleQueryChange(event.target.value)}
        />
        <p className="lock-list-count">
          {isLoading
            ? t("search.loading")
            : t("search.results", { count: results.length, total: locks.length })}
        </p>
      </div>
      <div
        ref={listRef}
        className="lock-list-scroll"
        onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
      >
        {isLoading ? (
          <p className="lock-list-empty">{t("search.loading")}</p>
        ) : results.length === 0 ? (
          <p className="lock-list-empty">{t("search.noResults")}</p>
        ) : (
          <div className="lock-list-virtual" style={{ height: totalHeight }}>
            <div className="lock-list-window" style={{ transform: `translateY(${offsetY}px)` }}>
              {visibleResults.map(({ feature }) => {
                const status = feature.properties.operationalStatus || "active";
                const waterway =
                  feature.properties.waterway && feature.properties.waterway !== "lock_gate"
                    ? feature.properties.waterway
                    : undefined;

                return (
                  <button
                    key={feature.properties.id}
                    className="lock-list-item"
                    type="button"
                    style={{ height: ROW_HEIGHT }}
                    onClick={() => onSelectLock(feature)}
                  >
                    <span className="lock-list-item-main">
                      <strong>{getLockDisplayName(locale, feature.properties.name)}</strong>
                      {waterway && <span className="lock-list-item-waterway">{waterway}</span>}
                    </span>
                    <span
                      className="lock-list-item-status"
                      style={{
                        color: getOperationalStatusColor(status),
                        borderColor: getOperationalStatusColor(status),
                      }}
                    >
                      {getOperationalStatusLabel(status, locale)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
