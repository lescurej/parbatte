import maplibregl, { type LngLatLike, type Map, type Popup } from "maplibre-gl";

type ShowMapPopupOptions = {
  maxWidth?: string;
  wrap?: boolean;
};

export function showMapPopup(
  map: Map,
  html: string,
  coordinates: LngLatLike,
  existingPopup?: Popup | null,
  options: ShowMapPopupOptions = {},
): Popup {
  existingPopup?.remove();

  const wrappedHtml = options.wrap === false ? html : `<div class="map-popup">${html}</div>`;

  return new maplibregl.Popup({
    closeButton: true,
    closeOnClick: true,
    maxWidth: options.maxWidth ?? "280px",
  })
    .setLngLat(coordinates)
    .setHTML(wrappedHtml)
    .addTo(map);
}
