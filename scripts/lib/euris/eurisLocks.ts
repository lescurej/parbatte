import type { LockFeature, LockFeatureCollection } from "../../../src/types/lock";

const EURIS_LOCKS_URL = "https://www.eurisportal.eu/api/arcgis/rest/services/locks/0/query";
const FRANCE_ENVELOPE = {
  xmin: -556597,
  ymin: 5163753,
  xmax: 1175317,
  ymax: 6621293,
};

type EurisFeature = {
  attributes: {
    OBJECTID: number;
    OBJECTNAME?: string;
    LONAME?: string;
    WW_NAME?: string;
    WWAUTHORIT?: string;
    LOCODE?: string;
    REMARK?: string;
    ACTIVE?: number;
  };
  geometry?: {
    x: number;
    y: number;
  };
};

type EurisResponse = {
  features?: EurisFeature[];
  exceededTransferLimit?: boolean;
};

function webMercatorToWgs84(x: number, y: number): [number, number] {
  const lon = (x / 20037508.34) * 180;
  const latRadians = (y / 20037508.34) * Math.PI;
  const lat = (180 / Math.PI) * (2 * Math.atan(Math.exp(latRadians)) - Math.PI / 2);

  return [lon, lat];
}

function toLockFeature(feature: EurisFeature, updatedAt: string): LockFeature | null {
  if (!feature.geometry) {
    return null;
  }

  const [lon, lat] = webMercatorToWgs84(feature.geometry.x, feature.geometry.y);
  const attributes = feature.attributes;
  const name = attributes.OBJECTNAME || attributes.LONAME || "Lock";

  return {
    type: "Feature",
    id: `euris/${attributes.OBJECTID}`,
    geometry: {
      type: "Point",
      coordinates: [lon, lat],
    },
    properties: {
      id: `euris/${attributes.OBJECTID}`,
      name,
      waterway: attributes.WW_NAME,
      status: attributes.ACTIVE === 1 ? "open" : "unknown",
      source: "euris",
      dataQuality: "auto",
      updatedAt,
    },
  };
}

async function fetchEurisPage(offset: number): Promise<EurisResponse> {
  const params = new URLSearchParams({
    where: "1=1",
    outFields: "*",
    returnGeometry: "true",
    resultOffset: String(offset),
    resultRecordCount: "2000",
    geometry: JSON.stringify(FRANCE_ENVELOPE),
    geometryType: "esriGeometryEnvelope",
    inSR: "102100",
    spatialRel: "esriSpatialRelIntersects",
    f: "json",
  });

  const response = await fetch(`${EURIS_LOCKS_URL}?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`EuRIS request failed with status ${response.status}.`);
  }

  return (await response.json()) as EurisResponse;
}

export async function fetchEurisLocks(updatedAt: string): Promise<LockFeatureCollection> {
  const features: LockFeature[] = [];
  let offset = 0;
  let hasMore = true;

  while (hasMore) {
    const payload = await fetchEurisPage(offset);
    const pageFeatures = (payload.features || [])
      .map((feature) => toLockFeature(feature, updatedAt))
      .filter((feature): feature is LockFeature => feature !== null);

    features.push(...pageFeatures);
    hasMore = Boolean(payload.exceededTransferLimit);
    offset += 2000;
    console.log(`Fetched ${pageFeatures.length} EuRIS locks (offset ${offset})`);
  }

  return {
    type: "FeatureCollection",
    features,
  };
}
