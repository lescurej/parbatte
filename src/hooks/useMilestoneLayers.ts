import { useEffect, useRef, type RefObject } from "react";
import { type Map, type MapLayerMouseEvent, type Popup } from "maplibre-gl";
import type { Feature, Geometry } from "geojson";
import { useI18n } from "../i18n/useI18n";
import { VIEWPORT_DEBOUNCE_MS, VIEWPORT_PADDING } from "../config/mapViewport";
import type { MilestoneFeature, MilestoneFeatureCollection } from "../types/milestone";
import { getGeoJsonSource } from "../utils/mapSources";
import {
  getFallbackMilestoneLabelLayout,
  getMilestoneLabelLayout,
} from "../utils/milestoneLabelLayout";
import { showMilestonePopup } from "../utils/showMilestonePopup";
import { filterPointFeatures } from "../utils/viewportFilter";
import { filterRedundantComputedMilestones } from "../utils/filterRedundantComputedMilestones";

import { getMilestoneColor, MILESTONES_MIN_ZOOM } from "../utils/milestoneTiles";

const MILESTONES_SOURCE = "fr-milestones";
const MILESTONES_LABELS_SOURCE = "fr-milestones-labels";
export const MILESTONES_DOTS_LAYER = "fr-milestones-dot";
export const MILESTONES_LABELS_LAYER = "fr-milestones-label";
const LABEL_MIN_ZOOM = 14;
const MILESTONE_OPACITY = 1;

export function raiseMilestoneLayers(map: Map): void {
  for (const layerId of [MILESTONES_DOTS_LAYER, MILESTONES_LABELS_LAYER]) {
    if (map.getLayer(layerId)) {
      map.moveLayer(layerId);
    }
  }
}

type UseMilestoneLayersOptions = {
  map: Map;
  milestones: MilestoneFeatureCollection;
  enabled?: boolean;
  popupRef: RefObject<Popup | null>;
};

function getViewportMilestones(features: MilestoneFeatureCollection["features"], map: Map) {
  const bounds = map.getBounds();
  const viewport = {
    south: bounds.getSouth() - VIEWPORT_PADDING,
    west: bounds.getWest() - VIEWPORT_PADDING,
    north: bounds.getNorth() + VIEWPORT_PADDING,
    east: bounds.getEast() + VIEWPORT_PADDING,
  };

  const filteredFeatures = filterRedundantComputedMilestones(
    features as MilestoneFeatureCollection["features"],
  );

  return {
    type: "FeatureCollection" as const,
    features: filterPointFeatures(filteredFeatures as Feature<Geometry>[], viewport),
  };
}

function getViewportLabelMilestones(features: MilestoneFeatureCollection["features"], map: Map) {
  const bounds = map.getBounds();
  const viewport = {
    south: bounds.getSouth() - VIEWPORT_PADDING,
    west: bounds.getWest() - VIEWPORT_PADDING,
    north: bounds.getNorth() + VIEWPORT_PADDING,
    east: bounds.getEast() + VIEWPORT_PADDING,
  };

  const filteredFeatures = filterRedundantComputedMilestones(
    features as MilestoneFeatureCollection["features"],
  );
  const visibleFeatures = filterPointFeatures(filteredFeatures as Feature<Geometry>[], viewport);

  return {
    type: "FeatureCollection" as const,
    features: visibleFeatures.map((feature) => {
      const milestone = feature as MilestoneFeature;
      const [anchorLon, anchorLat] = milestone.geometry.coordinates as [number, number];
      const { labelLon, labelLat } = milestone.properties;
      const hasLabelSide = labelLon !== undefined && labelLat !== undefined;
      const layout = hasLabelSide
        ? getMilestoneLabelLayout(map, anchorLon, anchorLat, labelLon, labelLat)
        : getFallbackMilestoneLabelLayout(map.getZoom());

      return {
        ...milestone,
        geometry: {
          type: "Point" as const,
          coordinates: [anchorLon, anchorLat] as [number, number],
        },
        properties: {
          ...milestone.properties,
          textAnchor: layout.textAnchor,
          textOffset: layout.textOffset,
        },
      };
    }),
  };
}

export function useMilestoneLayers({
  map,
  milestones,
  enabled = true,
  popupRef,
}: UseMilestoneLayersOptions) {
  const milestonesRef = useRef(milestones);
  const viewportKeyRef = useRef("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { locale } = useI18n();
  const localeRef = useRef(locale);

  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  useEffect(() => {
    milestonesRef.current = milestones;
  }, [milestones]);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    const emptyCollection = { type: "FeatureCollection" as const, features: [] };

    if (!map.getSource(MILESTONES_SOURCE)) {
      map.addSource(MILESTONES_SOURCE, {
        type: "geojson",
        data: emptyCollection,
      });
    }

    if (!map.getSource(MILESTONES_LABELS_SOURCE)) {
      map.addSource(MILESTONES_LABELS_SOURCE, {
        type: "geojson",
        data: emptyCollection,
      });
    }

    if (!map.getLayer(MILESTONES_DOTS_LAYER)) {
      map.addLayer({
        id: MILESTONES_DOTS_LAYER,
        type: "circle",
        source: MILESTONES_SOURCE,
        minzoom: MILESTONES_MIN_ZOOM,
        paint: {
          "circle-color": [
            "match",
            ["get", "source"],
            "osm",
            getMilestoneColor("osm"),
            "vnf",
            getMilestoneColor("vnf"),
            "computed",
            "#ffffff",
            getMilestoneColor("computed"),
          ],
          "circle-radius": [
            "interpolate",
            ["linear"],
            ["zoom"],
            12,
            ["match", ["get", "source"], "computed", 2.5, 3],
            14,
            ["match", ["get", "source"], "computed", 3, 4],
            16,
            ["match", ["get", "source"], "computed", 3.5, 5],
          ],
          "circle-stroke-color": [
            "match",
            ["get", "source"],
            "computed",
            getMilestoneColor("computed"),
            "#ffffff",
          ],
          "circle-stroke-width": ["match", ["get", "source"], "computed", 2, 1.5],
          "circle-opacity": ["match", ["get", "source"], "computed", 0.9, MILESTONE_OPACITY],
        },
      });
    }

    if (!map.getLayer(MILESTONES_LABELS_LAYER)) {
      map.addLayer({
        id: MILESTONES_LABELS_LAYER,
        type: "symbol",
        source: MILESTONES_LABELS_SOURCE,
        minzoom: LABEL_MIN_ZOOM,
        layout: {
          "text-field": [
            "case",
            ["==", ["get", "source"], "computed"],
            ["get", "label"],
            ["concat", "PK ", ["get", "label"]],
          ],
          "text-size": ["match", ["get", "source"], "computed", 10, 11],
          "text-anchor": ["get", "textAnchor"],
          "text-offset": ["get", "textOffset"],
          "text-allow-overlap": true,
          "text-ignore-placement": true,
        },
        paint: {
          "text-color": [
            "match",
            ["get", "source"],
            "computed",
            getMilestoneColor("computed"),
            "#0f172a",
          ],
          "text-halo-color": "#ffffff",
          "text-halo-width": 1.5,
          "text-opacity": ["match", ["get", "source"], "computed", 0.85, MILESTONE_OPACITY],
        },
      });
    }

    raiseMilestoneLayers(map);

    const updateViewportLayers = () => {
      const dotSource = getGeoJsonSource(map, MILESTONES_SOURCE);
      const labelSource = getGeoJsonSource(map, MILESTONES_LABELS_SOURCE);
      const bounds = map.getBounds();
      const viewportKey = [
        milestonesRef.current.features.length,
        bounds.getWest().toFixed(2),
        bounds.getSouth().toFixed(2),
        bounds.getEast().toFixed(2),
        bounds.getNorth().toFixed(2),
        map.getBearing().toFixed(1),
        map.getZoom().toFixed(1),
      ].join(":");

      if (viewportKeyRef.current === viewportKey) {
        return;
      }

      viewportKeyRef.current = viewportKey;

      if (milestonesRef.current.features.length === 0) {
        dotSource?.setData(emptyCollection);
        labelSource?.setData(emptyCollection);
      } else {
        dotSource?.setData(getViewportMilestones(milestonesRef.current.features, map));
        labelSource?.setData(getViewportLabelMilestones(milestonesRef.current.features, map));
      }

      if (map.getLayer(MILESTONES_DOTS_LAYER)) {
        map.setPaintProperty(MILESTONES_DOTS_LAYER, "circle-opacity", MILESTONE_OPACITY);
      }

      if (map.getLayer(MILESTONES_LABELS_LAYER)) {
        map.setPaintProperty(MILESTONES_LABELS_LAYER, "text-opacity", MILESTONE_OPACITY);
      }

      raiseMilestoneLayers(map);
    };

    const scheduleViewportUpdate = () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      debounceRef.current = setTimeout(updateViewportLayers, VIEWPORT_DEBOUNCE_MS);
    };

    const handleClick = (event: MapLayerMouseEvent) => {
      const feature = event.features?.[0];

      if (!feature?.properties) {
        return;
      }

      const properties = feature.properties as MilestoneFeatureCollection["features"][number]["properties"];
      popupRef.current = showMilestonePopup(
        map,
        properties,
        event.lngLat.toArray() as [number, number],
        localeRef.current,
        popupRef.current,
      );
    };

    const handleEnter = () => {
      map.getCanvas().style.cursor = "pointer";
    };

    const handleLeave = () => {
      map.getCanvas().style.cursor = "";
    };

    updateViewportLayers();
    map.on("moveend", scheduleViewportUpdate);
    map.on("zoomend", updateViewportLayers);
    map.on("click", MILESTONES_DOTS_LAYER, handleClick);
    map.on("click", MILESTONES_LABELS_LAYER, handleClick);
    map.on("mouseenter", MILESTONES_DOTS_LAYER, handleEnter);
    map.on("mouseenter", MILESTONES_LABELS_LAYER, handleEnter);
    map.on("mouseleave", MILESTONES_DOTS_LAYER, handleLeave);
    map.on("mouseleave", MILESTONES_LABELS_LAYER, handleLeave);
    map.fire("moveend");

    return () => {
      popupRef.current?.remove();
      popupRef.current = null;

      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }

      map.off("moveend", scheduleViewportUpdate);
      map.off("zoomend", updateViewportLayers);
      map.off("click", MILESTONES_DOTS_LAYER, handleClick);
      map.off("click", MILESTONES_LABELS_LAYER, handleClick);
      map.off("mouseenter", MILESTONES_DOTS_LAYER, handleEnter);
      map.off("mouseenter", MILESTONES_LABELS_LAYER, handleEnter);
      map.off("mouseleave", MILESTONES_DOTS_LAYER, handleLeave);
      map.off("mouseleave", MILESTONES_LABELS_LAYER, handleLeave);

      for (const layerId of [MILESTONES_LABELS_LAYER, MILESTONES_DOTS_LAYER]) {
        if (map.getLayer(layerId)) {
          map.removeLayer(layerId);
        }
      }

      for (const sourceId of [MILESTONES_LABELS_SOURCE, MILESTONES_SOURCE]) {
        if (map.getSource(sourceId)) {
          map.removeSource(sourceId);
        }
      }
    };
  }, [enabled, map, popupRef]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    viewportKeyRef.current = "";
    map.fire("moveend");
  }, [enabled, map, milestones.features.length]);
}
