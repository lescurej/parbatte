import { useEffect, useRef, type RefObject } from "react";
import { type Map, type MapLayerMouseEvent, type Popup } from "maplibre-gl";
import type { Feature, Geometry } from "geojson";
import { LOCKS_MIN_ZOOM, VIEWPORT_DEBOUNCE_MS, VIEWPORT_PADDING } from "../../config/mapViewport";
import { useI18n } from "../../i18n/useI18n";
import type { MilestoneFeatureCollection } from "../../types/milestone";
import { raiseMilestoneLayers, useMilestoneLayers } from "../../hooks/useMilestoneLayers";
import { useWaterwaysTiles } from "../../hooks/useWaterwaysTiles";
import type { MapLayerSettings } from "../../utils/mapLayerSettings";
import { getGeoJsonSource } from "../../utils/mapSources";
import type { FacilityFeatureCollection } from "../../types/facility";
import type { LockFeatureCollection } from "../../types/lock";
import { getFacilityColor } from "../../utils/facilityColor";
import { loadMapSprites } from "../../utils/loadMapSprites";
import { pickBestLockFeature } from "../../utils/lockFeatureScore";
import { normalizeFacilityProperties } from "../../utils/normalizeFacility";
import { normalizeLockProperties } from "../../utils/normalizeLocks";
import { getOperationalStatusColor, isLockVisibleOnMap } from "../../utils/operationalStatus";
import { showFacilityPopup } from "../../utils/showFacilityPopup";
import { showLockPopup } from "../../utils/showLockPopup";
import { FACILITIES_MIN_ZOOM } from "../../utils/facilityTiles";
import { filterLineFeatures, filterPointFeatures } from "../../utils/viewportFilter";

const EMPTY_COLLECTION = {
  type: "FeatureCollection" as const,
  features: [],
};

const LOCKS_SOURCE = "fr-locks";
const FACILITIES_SOURCE = "fr-facilities";
const LOCKS_CLUSTERS_LAYER = "fr-locks-cluster";
const LOCKS_LAYER = "fr-locks-symbol";
const FACILITIES_POINTS_LAYER = "fr-facilities-symbol";
const FACILITIES_BERTHS_LAYER = "fr-facilities-berth-line";

type LayersProps = {
  map: Map;
  layerSettings: MapLayerSettings;
  locks: LockFeatureCollection;
  facilities: FacilityFeatureCollection;
  milestones: MilestoneFeatureCollection;
  active: boolean;
  popupRef: RefObject<Popup | null>;
};

function getViewportPoints<T extends Feature<Geometry>>(features: T[], map: Map) {
  const bounds = map.getBounds();
  const viewport = {
    south: bounds.getSouth() - VIEWPORT_PADDING,
    west: bounds.getWest() - VIEWPORT_PADDING,
    north: bounds.getNorth() + VIEWPORT_PADDING,
    east: bounds.getEast() + VIEWPORT_PADDING,
  };

  return {
    type: "FeatureCollection" as const,
    features: filterPointFeatures(features, viewport),
  };
}

function getViewportLines<T extends Feature<Geometry>>(features: T[], map: Map) {
  const bounds = map.getBounds();
  const viewport = {
    south: bounds.getSouth() - VIEWPORT_PADDING,
    west: bounds.getWest() - VIEWPORT_PADDING,
    north: bounds.getNorth() + VIEWPORT_PADDING,
    east: bounds.getEast() + VIEWPORT_PADDING,
  };

  return {
    type: "FeatureCollection" as const,
    features: filterLineFeatures(features, viewport),
  };
}

function ensureBaseSources(map: Map): void {
  if (!map.getSource(LOCKS_SOURCE)) {
    map.addSource(LOCKS_SOURCE, {
      type: "geojson",
      data: EMPTY_COLLECTION,
      cluster: true,
      clusterMaxZoom: 12,
      clusterRadius: 42,
    });
  }

  if (!map.getSource(FACILITIES_SOURCE)) {
    map.addSource(FACILITIES_SOURCE, {
      type: "geojson",
      data: EMPTY_COLLECTION,
    });
  }
}

function ensureSymbolLayers(map: Map): void {
  if (!map.getLayer(LOCKS_CLUSTERS_LAYER)) {
    map.addLayer({
      id: LOCKS_CLUSTERS_LAYER,
      type: "circle",
      source: LOCKS_SOURCE,
      minzoom: LOCKS_MIN_ZOOM,
      filter: ["has", "point_count"],
      paint: {
        "circle-color": getOperationalStatusColor("active"),
        "circle-radius": ["step", ["get", "point_count"], 14, 20, 18, 100, 22],
        "circle-stroke-color": "#fff",
        "circle-stroke-width": 2,
        "circle-opacity": 0.9,
      },
    });
  }

  if (!map.getLayer(LOCKS_LAYER)) {
    map.addLayer({
      id: LOCKS_LAYER,
      type: "symbol",
      source: LOCKS_SOURCE,
      minzoom: LOCKS_MIN_ZOOM,
      filter: ["!", ["has", "point_count"]],
      layout: {
        "icon-image": "facility-lock",
        "icon-size": ["interpolate", ["linear"], ["zoom"], 7, 0.44, 12, 0.56, 16, 0.68],
        "icon-allow-overlap": true,
      },
      paint: {
        "icon-opacity": [
          "*",
          0.96,
          [
            "match",
            ["get", "operationalStatus"],
            "disused",
            0.55,
            "abandoned",
            0.5,
            "historic",
            0.65,
            "foreign",
            0.6,
            "unverified",
            0.75,
            1,
          ],
        ],
      },
    });
  }

  if (!map.getLayer(FACILITIES_BERTHS_LAYER)) {
    map.addLayer({
      id: FACILITIES_BERTHS_LAYER,
      type: "line",
      source: FACILITIES_SOURCE,
      minzoom: FACILITIES_MIN_ZOOM,
      filter: ["==", ["geometry-type"], "LineString"],
      paint: {
        "line-color": getFacilityColor("berth"),
        "line-opacity": 0.78,
        "line-width": ["interpolate", ["linear"], ["zoom"], 10, 2, 12, 4, 16, 6],
      },
    });
  }

  if (!map.getLayer(FACILITIES_POINTS_LAYER)) {
    map.addLayer({
      id: FACILITIES_POINTS_LAYER,
      type: "symbol",
      source: FACILITIES_SOURCE,
      minzoom: FACILITIES_MIN_ZOOM,
      filter: ["==", ["geometry-type"], "Point"],
      layout: {
        "icon-image": [
          "match",
          ["get", "facilityType"],
          "terminal",
          "facility-terminal",
          "marina",
          "facility-marina",
          "mooring",
          "facility-mooring",
          "seamark",
          "facility-seamark",
          "halt",
          "facility-halt",
          "bridge",
          "facility-bridge",
          "facility-mooring",
        ],
        "icon-size": ["interpolate", ["linear"], ["zoom"], 10, 0.42, 12, 0.52, 16, 0.64],
        "icon-allow-overlap": true,
      },
      paint: {
        "icon-opacity": 0.96,
      },
    });
  }
}

export default function Layers({
  map,
  layerSettings,
  locks,
  facilities,
  milestones,
  active,
  popupRef,
}: LayersProps) {
  const locksRef = useRef(locks);
  const facilitiesRef = useRef(facilities);
  const viewportKeyRef = useRef("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { locale } = useI18n();
  const localeRef = useRef(locale);

  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  useEffect(() => {
    ensureBaseSources(map);

    if (!map.getLayer(LOCKS_CLUSTERS_LAYER)) {
      map.addLayer({
        id: LOCKS_CLUSTERS_LAYER,
        type: "circle",
        source: LOCKS_SOURCE,
        minzoom: LOCKS_MIN_ZOOM,
        filter: ["has", "point_count"],
        paint: {
          "circle-color": getOperationalStatusColor("active"),
          "circle-radius": ["step", ["get", "point_count"], 14, 20, 18, 100, 22],
          "circle-stroke-color": "#fff",
          "circle-stroke-width": 2,
          "circle-opacity": 0.9,
        },
      });
    }
  }, [map]);

  useWaterwaysTiles(map, {
    beforeLayerId: LOCKS_CLUSTERS_LAYER,
    enabled: active,
    layerSettings,
  });

  useMilestoneLayers({
    map,
    milestones,
    enabled: active,
    popupRef,
  });

  useEffect(() => {
    locksRef.current = locks;
    facilitiesRef.current = facilities;
  }, [facilities, locks]);

  useEffect(() => {
    let disposed = false;

    const updateViewportLayers = () => {
      const zoom = map.getZoom();
      const bounds = map.getBounds();
      const viewportKey = [
        Math.floor(zoom * 10),
        bounds.getWest().toFixed(2),
        bounds.getSouth().toFixed(2),
        bounds.getEast().toFixed(2),
        bounds.getNorth().toFixed(2),
        locksRef.current.features.length,
        facilitiesRef.current.features.length,
      ].join(":");

      if (viewportKeyRef.current === viewportKey) {
        return;
      }

      viewportKeyRef.current = viewportKey;

      const locksSource = getGeoJsonSource(map, LOCKS_SOURCE);
      const facilitiesSource = getGeoJsonSource(map, FACILITIES_SOURCE);

      if (zoom < LOCKS_MIN_ZOOM) {
        locksSource?.setData(EMPTY_COLLECTION);
      } else {
        locksSource?.setData(
          getViewportPoints(
            locksRef.current.features.filter((feature) =>
              isLockVisibleOnMap(feature.properties.operationalStatus),
            ),
            map,
          ),
        );
      }

      if (zoom < FACILITIES_MIN_ZOOM || facilitiesRef.current.features.length === 0) {
        facilitiesSource?.setData(EMPTY_COLLECTION);
      } else {
        const points = getViewportPoints(
          facilitiesRef.current.features.filter((feature) => feature.geometry.type === "Point"),
          map,
        );
        const lines = getViewportLines(
          facilitiesRef.current.features.filter((feature) => feature.geometry.type === "LineString"),
          map,
        );

        facilitiesSource?.setData({
          type: "FeatureCollection",
          features: [...points.features, ...lines.features],
        });
      }
    };

    const scheduleViewportUpdate = () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      debounceRef.current = setTimeout(updateViewportLayers, VIEWPORT_DEBOUNCE_MS);
    };

    const handleLockClick = (event: MapLayerMouseEvent) => {
      const feature = pickBestLockFeature(event.features ?? []);

      if (!feature?.properties) {
        return;
      }

      const properties = normalizeLockProperties(feature.properties);
      popupRef.current = showLockPopup(map, properties, event.lngLat, localeRef.current, popupRef.current);
    };

    const handleClusterClick = (event: MapLayerMouseEvent) => {
      const feature = event.features?.[0];

      if (!feature || feature.geometry.type !== "Point") {
        return;
      }

      const clusterId = feature.properties?.cluster_id;

      if (clusterId === undefined) {
        return;
      }

      const source = getGeoJsonSource(map, LOCKS_SOURCE);

      if (!source) {
        return;
      }

      source.getClusterExpansionZoom(clusterId).then((zoom) => {
        if (disposed || feature.geometry.type !== "Point") {
          return;
        }

        map.easeTo({
          center: feature.geometry.coordinates as [number, number],
          zoom,
        });
      });
    };

    const handleFacilityClick = (event: MapLayerMouseEvent) => {
      const lockFeatures = map.queryRenderedFeatures(event.point, { layers: [LOCKS_LAYER] });
      const lock = pickBestLockFeature(lockFeatures);

      if (lock?.properties) {
        const properties = normalizeLockProperties(lock.properties);
        popupRef.current = showLockPopup(map, properties, event.lngLat, localeRef.current, popupRef.current);
        return;
      }

      const feature = event.features?.[0];

      if (!feature?.properties) {
        return;
      }

      const properties = normalizeFacilityProperties(feature.properties);
      popupRef.current = showFacilityPopup(map, properties, event.lngLat, localeRef.current, popupRef.current);
    };

    const handleEnter = () => {
      map.getCanvas().style.cursor = "pointer";
    };

    const handleLeave = () => {
      map.getCanvas().style.cursor = "";
    };

    const bindEvents = () => {
      map.on("moveend", scheduleViewportUpdate);
      map.on("zoomend", updateViewportLayers);
      map.on("click", LOCKS_LAYER, handleLockClick);
      map.on("click", LOCKS_CLUSTERS_LAYER, handleClusterClick);
      map.on("mouseenter", LOCKS_LAYER, handleEnter);
      map.on("mouseenter", LOCKS_CLUSTERS_LAYER, handleEnter);
      map.on("mouseleave", LOCKS_LAYER, handleLeave);
      map.on("mouseleave", LOCKS_CLUSTERS_LAYER, handleLeave);
      map.on("click", FACILITIES_POINTS_LAYER, handleFacilityClick);
      map.on("click", FACILITIES_BERTHS_LAYER, handleFacilityClick);
      map.on("mouseenter", FACILITIES_POINTS_LAYER, handleEnter);
      map.on("mouseenter", FACILITIES_BERTHS_LAYER, handleEnter);
      map.on("mouseleave", FACILITIES_POINTS_LAYER, handleLeave);
      map.on("mouseleave", FACILITIES_BERTHS_LAYER, handleLeave);
    };

    const unbindEvents = () => {
      map.off("moveend", scheduleViewportUpdate);
      map.off("zoomend", updateViewportLayers);
      map.off("click", LOCKS_LAYER, handleLockClick);
      map.off("click", LOCKS_CLUSTERS_LAYER, handleClusterClick);
      map.off("mouseenter", LOCKS_LAYER, handleEnter);
      map.off("mouseenter", LOCKS_CLUSTERS_LAYER, handleEnter);
      map.off("mouseleave", LOCKS_LAYER, handleLeave);
      map.off("mouseleave", LOCKS_CLUSTERS_LAYER, handleLeave);
      map.off("click", FACILITIES_POINTS_LAYER, handleFacilityClick);
      map.off("click", FACILITIES_BERTHS_LAYER, handleFacilityClick);
      map.off("mouseenter", FACILITIES_POINTS_LAYER, handleEnter);
      map.off("mouseenter", FACILITIES_BERTHS_LAYER, handleEnter);
      map.off("mouseleave", FACILITIES_POINTS_LAYER, handleLeave);
      map.off("mouseleave", FACILITIES_BERTHS_LAYER, handleLeave);
    };

    const initialize = () => {
      ensureBaseSources(map);
      loadMapSprites(map);

      if (disposed) {
        return;
      }

      ensureSymbolLayers(map);
      updateViewportLayers();
      raiseMilestoneLayers(map);
      bindEvents();
      map.fire("moveend");
      map.triggerRepaint();
    };

    initialize();

    return () => {
      disposed = true;
      popupRef.current?.remove();
      popupRef.current = null;

      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }

      unbindEvents();
    };
  }, [map, popupRef]);

  useEffect(() => {
    viewportKeyRef.current = "";
    raiseMilestoneLayers(map);
    map.fire("moveend");
  }, [facilities.features.length, locks.features.length, map]);

  return null;
}
