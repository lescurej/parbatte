import type { FacilityFeatureCollection, FacilityPointFeature } from "../../../src/types/facility";
import { esriPointToGeoJson } from "./eurisGeometry";
import { fetchEurisArcgis } from "./fetchEurisArcgis";

type EurisTerminalAttributes = {
  OBJECTID: number;
  OBJECTNAME?: string;
  LONAME?: string;
  ADDRESS?: string;
  WW_NAME?: string;
  CATHAF?: string;
  COMCHA?: string;
  COMNAME?: string;
  OPERATOR?: string;
  STATUS?: string;
  AV_FUEL?: number;
  AV_PUMP?: number;
  REMARK?: string;
};

function hasServiceFlag(value?: number): boolean {
  return value === 1;
}

function toTerminalFeature(
  feature: { attributes: EurisTerminalAttributes; geometry?: Record<string, unknown> },
  updatedAt: string,
): FacilityPointFeature | null {
  const attributes = feature.attributes;
  const geometry = esriPointToGeoJson(feature.geometry as { x: number; y: number } | undefined);
  const name = attributes.OBJECTNAME || attributes.LONAME || "Terminal";

  if (!geometry) {
    return null;
  }

  return {
    type: "Feature",
    id: `euris/terminal/${attributes.OBJECTID}`,
    geometry,
    properties: {
      id: `euris/terminal/${attributes.OBJECTID}`,
      name,
      facilityType: "terminal",
      waterway: attributes.WW_NAME,
      address: attributes.ADDRESS,
      vhfChannel: attributes.COMCHA,
      phone: attributes.COMNAME,
      operator: attributes.OPERATOR,
      category: attributes.CATHAF,
      status: attributes.STATUS,
      services: {
        fuel: hasServiceFlag(attributes.AV_FUEL),
        pumpOut: hasServiceFlag(attributes.AV_PUMP),
      },
      remark: attributes.REMARK,
      source: "euris",
      updatedAt,
    },
  };
}

export async function fetchEurisTerminals(updatedAt: string): Promise<FacilityFeatureCollection> {
  const rawFeatures = await fetchEurisArcgis<EurisTerminalAttributes>({ service: "terminals" });
  const features = rawFeatures
    .map((feature) => toTerminalFeature(feature, updatedAt))
    .filter((feature): feature is FacilityPointFeature => feature !== null);

  return {
    type: "FeatureCollection",
    features,
  };
}
