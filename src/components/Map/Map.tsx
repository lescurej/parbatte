import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import LockList from "../LockList";
import NavRail, { type ViewMode } from "../NavRail";
import SearchPanel from "../SearchPanel";
import { useI18n } from "../../i18n/useI18n";
import { resolveErrorMessage } from "../../i18n/translations";
import { useMapLayerSettings } from "../../hooks/useMapLayerSettings";
import { useFacilities } from "../../hooks/useFacilities";
import { useMilestones } from "../../hooks/useMilestones";
import { useLocks } from "../../hooks/useLocks";
import { useMapPopup } from "../../hooks/useMapPopup";
import { useGeolocation } from "../../hooks/useGeolocation";
import { useMapLibreMap } from "../../hooks/useMapLibreMap";
import type { FacilityFeature } from "../../types/facility";
import type { LockFeature } from "../../types/lock";
import type { PlaceSearchResult } from "../../utils/geocodeSearch";
import { getFacilityCoordinates } from "../../utils/getFeatureCoordinates";
import { buildFacilitySearchIndex } from "../../utils/facilitySearch";
import { buildLockSearchIndex } from "../../utils/lockSearch";
import { gotoMapTarget } from "../../utils/mapNavigation";
import { showFacilityPopup } from "../../utils/showFacilityPopup";
import { showLockPopup } from "../../utils/showLockPopup";
import LayerDock from "./LayerDock";
import LayersPanel from "./LayersPanel";
import GeolocateButton from "./GeolocateButton";
import Layers from "./Layers";
import SearchButton from "./SearchButton";

const SettingsPanel = lazy(() => import("../SettingsPanel"));

export default function Map() {
  const { locale, t } = useI18n();
  const [viewMode, setViewMode] = useState<ViewMode>("map");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isLayersOpen, setIsLayersOpen] = useState(false);
  const [isLayersPanelOpen, setIsLayersPanelOpen] = useState(false);
  const { containerRef, map, isReady, error } = useMapLibreMap();
  const { locate, isLocating, error: geolocationError } = useGeolocation(map);
  const { layerSettings, setLayerOpacity } = useMapLayerSettings(map, isReady);
  const { locks, searchLocks, isLoading: locksLoading, error: locksError } = useLocks(map, {
    forceLoadSearch: isSearchOpen || viewMode === "list",
  });
  const {
    facilities,
    searchFacilities,
    isLoading: facilitiesLoading,
    error: facilitiesError,
  } = useFacilities(map, { forceLoad: isSearchOpen });
  const { milestones, error: milestonesError } = useMilestones(map, {
    enabled: viewMode === "map" && isReady,
  });
  const popupRef = useMapPopup();
  const lockSearchIndex = useMemo(
    () => buildLockSearchIndex(searchLocks.features, locale),
    [locale, searchLocks.features],
  );
  const facilitySearchIndex = useMemo(
    () => buildFacilitySearchIndex(searchFacilities.features as FacilityFeature[], locale),
    [locale, searchFacilities.features],
  );
  const errorMessage = [...new Set([error, locksError, facilitiesError, milestonesError, geolocationError].filter(Boolean))]
    .map((value) => resolveErrorMessage(locale, value))
    .join(" · ");
  const [dismissedError, setDismissedError] = useState("");
  const showErrorToast = Boolean(errorMessage) && dismissedError !== errorMessage;

  const runAfterMapVisible = useCallback((action: () => void) => {
    if (viewMode === "list") {
      requestAnimationFrame(action);
      return;
    }

    action();
  }, [viewMode]);

  const focusLockOnMap = useCallback(
    (feature: LockFeature) => {
      if (!map) {
        return;
      }

      const [longitude, latitude] = feature.geometry.coordinates;

      map.resize();
      gotoMapTarget(map, [longitude, latitude], 14);
      popupRef.current = showLockPopup(
        map,
        feature.properties,
        [longitude, latitude],
        locale,
        popupRef.current,
      );
    },
    [locale, map, popupRef],
  );

  const handleSelectLock = useCallback(
    (feature: LockFeature) => {
      setIsSearchOpen(false);
      setViewMode("map");
      runAfterMapVisible(() => {
        focusLockOnMap(feature);
      });
    },
    [focusLockOnMap, runAfterMapVisible],
  );

  const focusFacilityOnMap = useCallback(
    (feature: FacilityFeature) => {
      if (!map) {
        return;
      }

      const coordinates = getFacilityCoordinates(feature);

      map.resize();
      gotoMapTarget(map, coordinates, 14);
      popupRef.current = showFacilityPopup(
        map,
        feature.properties,
        coordinates,
        locale,
        popupRef.current,
      );
    },
    [locale, map, popupRef],
  );

  const focusPlaceOnMap = useCallback(
    (place: PlaceSearchResult) => {
      if (!map) {
        return;
      }

      const zoom = place.placeType === "city" ? 12 : place.placeType === "street" ? 15 : 16;

      map.resize();
      gotoMapTarget(map, place.coordinates, zoom);
    },
    [map],
  );

  const handleSelectFacility = useCallback(
    (feature: FacilityFeature) => {
      setIsSearchOpen(false);
      setViewMode("map");
      runAfterMapVisible(() => {
        focusFacilityOnMap(feature);
      });
    },
    [focusFacilityOnMap, runAfterMapVisible],
  );

  const handleSelectPlace = useCallback(
    (place: PlaceSearchResult) => {
      setIsSearchOpen(false);
      setViewMode("map");
      runAfterMapVisible(() => {
        focusPlaceOnMap(place);
      });
    },
    [focusPlaceOnMap, runAfterMapVisible],
  );

  useEffect(() => {
    if (viewMode !== "map" || !map || !isReady) {
      return;
    }

    requestAnimationFrame(() => {
      map.resize();
    });
  }, [isReady, map, viewMode]);

  return (
    <main className="app">
      <NavRail value={viewMode} onChange={setViewMode} />
      {showErrorToast && (
        <p
          className="app-toast app-toast-error"
          role="alert"
          onClick={() => setDismissedError(errorMessage)}
        >
          {errorMessage}
        </p>
      )}
      <div className="app-content">
        <div className={`map-view${viewMode !== "map" ? " map-view-hidden" : ""}`}>
          <div ref={containerRef} className="map" />
          {isReady && map && (
            <Layers
              map={map}
              layerSettings={layerSettings}
              locks={locks}
              facilities={facilities}
              milestones={milestones}
              active={viewMode === "map"}
              popupRef={popupRef}
            />
          )}
          {isReady && map && viewMode === "map" && (
            <div className="map-tools">
              <div className="map-tools-group">
                <LayerDock
                  isOpen={isLayersOpen}
                  openLabel={t("layers.open")}
                  closeLabel={t("layers.close")}
                  layerSettings={layerSettings}
                  onOpenChange={(open) => {
                    if (open) {
                      setIsSearchOpen(false);
                      setIsLayersPanelOpen(false);
                    }
                    setIsLayersOpen(open);
                  }}
                  onOpenPanel={() => {
                    setIsSearchOpen(false);
                    setIsLayersOpen(false);
                    setIsLayersPanelOpen(true);
                  }}
                  onLayerOpacityChange={setLayerOpacity}
                />
              </div>
              <div className="map-tools-group">
                <SearchButton
                  isOpen={isSearchOpen}
                  ariaLabel={isSearchOpen ? t("search.close") : t("search.open")}
                  onClick={() => {
                    setIsLayersOpen(false);
                    setIsLayersPanelOpen(false);
                    setIsSearchOpen((open) => !open);
                  }}
                />
                <GeolocateButton isLocating={isLocating} onLocate={locate} />
              </div>
            </div>
          )}
          {isReady && map && viewMode === "map" && isLayersPanelOpen && (
            <LayersPanel
              layerSettings={layerSettings}
              onLayerOpacityChange={setLayerOpacity}
              onClose={() => setIsLayersPanelOpen(false)}
            />
          )}
          {isReady && map && viewMode === "map" && isSearchOpen && (
            <SearchPanel
              lockIndex={lockSearchIndex}
              facilityIndex={facilitySearchIndex}
              locksLoading={locksLoading}
              facilitiesLoading={facilitiesLoading}
              onClose={() => setIsSearchOpen(false)}
              onSelectLock={handleSelectLock}
              onSelectFacility={handleSelectFacility}
              onSelectPlace={handleSelectPlace}
            />
          )}
        </div>
        {viewMode === "list" && (
          <LockList
            locks={searchLocks.features}
            searchIndex={lockSearchIndex}
            isLoading={locksLoading}
            onSelectLock={handleSelectLock}
          />
        )}
        {viewMode === "settings" && (
          <Suspense fallback={null}>
            <SettingsPanel />
          </Suspense>
        )}
      </div>
    </main>
  );
}
