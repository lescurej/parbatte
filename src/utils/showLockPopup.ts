import type { LngLatLike, Map, Popup } from "maplibre-gl";
import type { LockProperties } from "../types/lock";
import type { Locale } from "../i18n/translations";
import { getLockPopupHtml } from "./lockPopup";
import { showMapPopup } from "./showMapPopup";

export function showLockPopup(
  map: Map,
  properties: LockProperties,
  coordinates: LngLatLike,
  locale: Locale,
  existingPopup?: Popup | null,
): Popup {
  return showMapPopup(map, getLockPopupHtml(properties, locale), coordinates, existingPopup, {
    wrap: false,
  });
}
