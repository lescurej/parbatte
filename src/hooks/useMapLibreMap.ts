import { useEffect, useRef, useState } from "react";
import maplibregl, { type Map } from "maplibre-gl";
import {
  SATELLITE_LAYER_ID,
  SATELLITE_SOURCE_ID,
  getSatelliteSource,
  getVectorStyle,
} from "../config/mapStyles";
import { toI18nError } from "../i18n/translations";

import {
  loadMapViewState,
  MAP_MAX_ZOOM,
  MAP_MIN_ZOOM,
  persistMapViewState,
  readMapViewState,
} from "../utils/mapViewState";

function isRecoverableMapError(message: string): boolean {
  return (
    message.includes("Failed to fetch") ||
    /tile/i.test(message) ||
    message.includes("AJAXError") ||
    message.includes("geopf.fr")
  );
}

function getSatelliteInsertBeforeLayerId(mapInstance: Map): string | undefined {
  const layers = mapInstance.getStyle()?.layers ?? [];

  return layers.find((layer) => layer.id !== "background")?.id;
}

function addSatelliteLayer(mapInstance: Map): void {
  if (mapInstance.getSource(SATELLITE_SOURCE_ID)) {
    return;
  }

  mapInstance.addSource(SATELLITE_SOURCE_ID, getSatelliteSource());
  mapInstance.addLayer(
    {
      id: SATELLITE_LAYER_ID,
      type: "raster",
      source: SATELLITE_SOURCE_ID,
      paint: {
        "raster-opacity": 0,
      },
    },
    getSatelliteInsertBeforeLayerId(mapInstance),
  );
}

export function useMapLibreMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);
  const [map, setMap] = useState<Map | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const container = containerRef.current;

    if (!container || mapRef.current) {
      return undefined;
    }

    let disposed = false;

    const resizeMap = () => {
      mapRef.current?.resize();
    };

    const handleLoad = () => {
      if (disposed || !mapRef.current) {
        return;
      }

      resizeMap();
      setError("");

      try {
        addSatelliteLayer(mapRef.current);
      } catch {
        setError(toI18nError("map.loadFailed"));
      }

      setIsReady(true);
    };

    const handleError = (event: maplibregl.ErrorEvent) => {
      if (disposed) {
        return;
      }

      const message = event.error?.message ?? "";

      if (isRecoverableMapError(message)) {
        return;
      }

      setError(message || toI18nError("map.loadFailed"));
    };

    const savedView = loadMapViewState();

    const mapInstance = new maplibregl.Map({
      container,
      style: getVectorStyle(),
      center: [savedView.lng, savedView.lat],
      zoom: savedView.zoom,
      minZoom: MAP_MIN_ZOOM,
      maxZoom: MAP_MAX_ZOOM,
      dragRotate: false,
      touchPitch: false,
      pitchWithRotate: false,
    });

    let persistTimeout: number | undefined;

    const schedulePersistView = () => {
      if (persistTimeout !== undefined) {
        window.clearTimeout(persistTimeout);
      }

      persistTimeout = window.setTimeout(() => {
        persistMapViewState(readMapViewState(mapInstance));
      }, 250);
    };

    mapInstance.on("moveend", schedulePersistView);

    mapRef.current = mapInstance;
    setMap(mapInstance);

    mapInstance.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    mapInstance.once("style.load", handleLoad);
    mapInstance.on("error", handleError);

    const resizeObserver = new ResizeObserver(resizeMap);
    resizeObserver.observe(container);

    window.addEventListener("resize", resizeMap);
    window.visualViewport?.addEventListener("resize", resizeMap);

    requestAnimationFrame(resizeMap);

    return () => {
      disposed = true;
      if (persistTimeout !== undefined) {
        window.clearTimeout(persistTimeout);
      }
      mapInstance.off("moveend", schedulePersistView);
      window.removeEventListener("resize", resizeMap);
      window.visualViewport?.removeEventListener("resize", resizeMap);
      resizeObserver.disconnect();
      mapInstance.off("style.load", handleLoad);
      mapInstance.off("error", handleError);
      mapInstance.remove();
      mapRef.current = null;
      container.replaceChildren();
      setMap(null);
      setIsReady(false);
      setError("");
    };
  }, []);

  return { containerRef, map, isReady, error };
}
