import type { Feature, FeatureCollection, Geometry } from "geojson";

type WaterwayProperties = {
  id: number;
  type: "node" | "way" | "relation";
  tags: Record<string, string>;
};

export type WaterwayFeature = Feature<Geometry, WaterwayProperties>;

export type WaterwayFeatureCollection = FeatureCollection<Geometry, WaterwayProperties>;
