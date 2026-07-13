import { useCallback, useEffect, useRef, useState } from "react";
import maplibregl, { type LngLatLike, type Map, type Marker } from "maplibre-gl";
import { toI18nError } from "../i18n/translations";

function createUserMarker(): Marker {
  const element = document.createElement("div");
  element.className = "user-location";

  return new maplibregl.Marker({ element });
}

export function useGeolocation(map: Map | null) {
  const markerRef = useRef<Marker | null>(null);
  const mountedRef = useRef(true);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState("");

  const locate = useCallback(() => {
    if (!map) {
      return;
    }

    if (!navigator.geolocation) {
      setError(toI18nError("geolocation.notSupported"));
      return;
    }

    setIsLocating(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!mountedRef.current) {
          return;
        }

        const coordinates: LngLatLike = [position.coords.longitude, position.coords.latitude];

        if (!markerRef.current) {
          markerRef.current = createUserMarker();
        }

        markerRef.current.setLngLat(coordinates).addTo(map);
        map.flyTo({ center: coordinates, zoom: 13, essential: true });
        setIsLocating(false);
      },
      (locationError) => {
        if (!mountedRef.current) {
          return;
        }

        if (locationError.code === locationError.TIMEOUT) {
          setError(toI18nError("geolocation.timeout"));
        } else {
          setError(toI18nError("geolocation.failed"));
        }
        setIsLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      },
    );
  }, [map]);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      markerRef.current?.remove();
      markerRef.current = null;
    };
  }, []);

  return { locate, isLocating, error };
}
