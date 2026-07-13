import type { Map } from "maplibre-gl";

const SEARCH_GOTO_DURATION_MS = 280;

export function gotoMapTarget(map: Map, center: [number, number], zoom: number): void {
  map.stop();
  map.easeTo({
    center,
    zoom,
    duration: SEARCH_GOTO_DURATION_MS,
    essential: true,
  });
}
