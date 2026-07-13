import type { Feature, FeatureCollection, Point } from "geojson";

export type MilestoneSource = "osm" | "vnf" | "computed";

export type MilestoneProperties = {
  id: string;
  pk: number;
  label: string;
  waterway?: string;
  source: MilestoneSource;
  updatedAt: string;
  labelLon?: number;
  labelLat?: number;
};

export type MilestoneFeature = Feature<Point, MilestoneProperties>;

export type MilestoneFeatureCollection = FeatureCollection<Point, MilestoneProperties>;
