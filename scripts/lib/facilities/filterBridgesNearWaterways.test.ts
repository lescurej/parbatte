import { describe, expect, it } from "vitest";
import type { FacilityPointFeature } from "../../../src/types/facility";
import type { WaterwayFeatureCollection } from "../../../src/types/geo";
import {
  BRIDGE_MAX_WATERWAY_DISTANCE_METERS,
  filterBridgesNearWaterways,
} from "./filterBridgesNearWaterways";
import { isNavigationBridge, isRelevantBridgeFeature } from "./isNavigationBridge";

function bridge(
  coordinates: [number, number],
  properties: Partial<FacilityPointFeature["properties"]> = {},
): FacilityPointFeature {
  return {
    type: "Feature",
    id: "bridge-1",
    geometry: { type: "Point", coordinates },
    properties: {
      id: "bridge-1",
      name: "Test bridge",
      facilityType: "bridge",
      source: "osm",
      updatedAt: "2026-01-01",
      ...properties,
    },
  };
}

const waterways: WaterwayFeatureCollection = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      id: "canal-1",
      properties: { id: 1, type: "way", tags: { waterway: "canal", name: "Canal test" } },
      geometry: {
        type: "LineString",
        coordinates: [
          [2.35, 48.85],
          [2.36, 48.85],
        ],
      },
    },
  ],
};

describe("isNavigationBridge", () => {
  it("accepts seamark bridges", () => {
    expect(isNavigationBridge({ "seamark:type": "bridge" })).toBe(true);
  });

  it("accepts bridges tagged with a waterway", () => {
    expect(isNavigationBridge({ bridge: "yes", waterway: "canal" })).toBe(true);
  });

  it("rejects viaducts without waterway context", () => {
    expect(isNavigationBridge({ bridge: "viaduct" })).toBe(false);
  });

  it("rejects movable bridges without waterway or seamark context", () => {
    expect(isNavigationBridge({ bridge: "movable" })).toBe(false);
  });
});

describe("isRelevantBridgeFeature", () => {
  it("rejects viaducts without a linked waterway", () => {
    expect(isRelevantBridgeFeature("viaduct")).toBe(false);
    expect(isRelevantBridgeFeature("viaduct", "Canal du Midi")).toBe(true);
  });
});

describe("filterBridgesNearWaterways", () => {
  it("keeps bridges on a canal and drops distant viaducts", () => {
    const filtered = filterBridgesNearWaterways(
      [
        bridge([2.355, 48.85]),
        bridge([2.355, 48.86], { category: "viaduct" }),
        bridge([2.4, 48.9], { category: "viaduct", waterway: "Canal du Midi" }),
      ],
      waterways,
    );

    expect(filtered).toHaveLength(1);
    expect(filtered[0].geometry.coordinates).toEqual([2.355, 48.85]);
  });

  it("uses a tight crossing distance", () => {
    expect(BRIDGE_MAX_WATERWAY_DISTANCE_METERS).toBeLessThanOrEqual(50);
  });
});
