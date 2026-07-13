import type { Feature, FeatureCollection, LineString, Point } from "geojson";

export type FacilityType =
  | "terminal"
  | "berth"
  | "marina"
  | "mooring"
  | "seamark"
  | "halt"
  | "bridge";

export type FacilityServices = {
  water?: boolean;
  electricity?: boolean;
  fuel?: boolean;
  pumpOut?: boolean;
  shower?: boolean;
  toilets?: boolean;
};

export type FacilityProperties = {
  id: string;
  name: string;
  facilityType: FacilityType;
  waterway?: string;
  address?: string;
  phone?: string;
  website?: string;
  vhfChannel?: string;
  operator?: string;
  category?: string;
  status?: string;
  berthLengthM?: number;
  berthWidthM?: number;
  maxLengthM?: number;
  maxDraughtM?: number;
  maxHeightM?: number;
  services?: FacilityServices;
  seamarkType?: string;
  mooringCategory?: string;
  fee?: string;
  maxStay?: string;
  remark?: string;
  source: string;
  updatedAt: string;
};

export type FacilityPointFeature = Feature<Point, FacilityProperties>;
export type FacilityLineFeature = Feature<LineString, FacilityProperties>;
export type FacilityFeature = FacilityPointFeature | FacilityLineFeature;
export type FacilityFeatureCollection = FeatureCollection<Point | LineString, FacilityProperties>;
