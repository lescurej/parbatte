import type { LngLatLike, Map, Popup } from "maplibre-gl";
import type { FacilityProperties } from "../types/facility";
import type { Locale } from "../i18n/translations";
import { getFacilityPopupHtml } from "./facilityPopup";
import { showMapPopup } from "./showMapPopup";

export function showFacilityPopup(
  map: Map,
  properties: FacilityProperties,
  coordinates: LngLatLike,
  locale: Locale,
  existingPopup?: Popup | null,
): Popup {
  return showMapPopup(map, getFacilityPopupHtml(properties, locale), coordinates, existingPopup, {
    wrap: false,
  });
}
