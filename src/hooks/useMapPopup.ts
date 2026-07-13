import { useRef } from "react";
import type { Popup } from "maplibre-gl";

export function useMapPopup() {
  const popupRef = useRef<Popup | null>(null);
  return popupRef;
}
