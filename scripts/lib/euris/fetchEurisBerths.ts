import type { FacilityFeatureCollection, FacilityLineFeature } from "../../../src/types/facility";
import { esriPathsToGeoJson } from "./eurisGeometry";
import { fetchEurisArcgis } from "./fetchEurisArcgis";
import { isHaltName } from "../facilities/resolveFacilityName";

type EurisBerthAttributes = {
  OBJECTID: number;
  OBJECTNAME?: string;
  WW_NAME?: string;
  BER_LENGTH?: number;
  BER_WIDTH?: number;
  BOLLCNT?: number;
  STATUS?: string;
  CONDITIONS?: string;
  MDRAUGHTCM?: number;
  MLENGTHCM?: number;
  REMARK?: string;
};

function centimetersToMeters(value?: number): number | undefined {
  if (!Number.isFinite(value) || value === 0) {
    return undefined;
  }

  return Math.round((value as number) / 10) / 100;
}

function toBerthFeature(
  feature: { attributes: EurisBerthAttributes; geometry?: Record<string, unknown> },
  updatedAt: string,
): FacilityLineFeature | null {
  const attributes = feature.attributes;
  const geometry = esriPathsToGeoJson(feature.geometry as { paths?: number[][][] } | undefined);
  const name = attributes.OBJECTNAME || "Berth";
  const facilityType = isHaltName(name, attributes.REMARK) ? "halt" : "berth";

  if (!geometry) {
    return null;
  }

  return {
    type: "Feature",
    id: `euris/berth/${attributes.OBJECTID}`,
    geometry,
    properties: {
      id: `euris/berth/${attributes.OBJECTID}`,
      name,
      facilityType,
      waterway: attributes.WW_NAME,
      status: attributes.STATUS,
      berthLengthM: attributes.BER_LENGTH ? attributes.BER_LENGTH / 100 : undefined,
      berthWidthM: attributes.BER_WIDTH ? attributes.BER_WIDTH / 100 : undefined,
      maxLengthM: centimetersToMeters(attributes.MLENGTHCM),
      maxDraughtM: centimetersToMeters(attributes.MDRAUGHTCM),
      remark: [attributes.CONDITIONS, attributes.REMARK].filter(Boolean).join(" · ") || undefined,
      source: "euris",
      updatedAt,
    },
  };
}

export async function fetchEurisBerths(updatedAt: string): Promise<FacilityFeatureCollection> {
  const rawFeatures = await fetchEurisArcgis<EurisBerthAttributes>({ service: "berths" });
  const features = rawFeatures
    .map((feature) => toBerthFeature(feature, updatedAt))
    .filter((feature): feature is FacilityLineFeature => feature !== null);

  return {
    type: "FeatureCollection",
    features,
  };
}
