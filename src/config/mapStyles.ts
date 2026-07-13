import type { RasterSourceSpecification } from "maplibre-gl";

const VECTOR_STYLE = "/styles/parbatte-outline.json";
export const SATELLITE_LAYER_ID = "ign-ortho";
export const SATELLITE_SOURCE_ID = "ign-ortho";

const PLACEHOLDER_GEOPF_API_KEY = "your_geopf_api_key";

function getGeopfApiKey(): string {
  const apiKey = import.meta.env.VITE_GEOPF_API_KEY?.trim() || "";

  if (!apiKey || apiKey === PLACEHOLDER_GEOPF_API_KEY) {
    return "";
  }

  return apiKey;
}

export function getVectorStyle(): string {
  const customStyle = import.meta.env.VITE_MAP_STYLE_URL?.trim();

  if (customStyle) {
    return customStyle;
  }

  return VECTOR_STYLE;
}

function getSatelliteTileUrl(): string {
  const baseUrl =
    "https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&TileMatrixSet=PM&FORMAT=image/jpeg&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}";
  const apiKey = getGeopfApiKey();

  return apiKey ? `${baseUrl}&apikey=${apiKey}` : baseUrl;
}

export function getSatelliteSource(): RasterSourceSpecification {
  return {
    type: "raster",
    tiles: [getSatelliteTileUrl()],
    tileSize: 256,
    attribution: "© IGN",
    maxzoom: 19,
  };
}
