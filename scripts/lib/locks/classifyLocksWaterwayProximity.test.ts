import { describe, expect, it } from "vitest";
import type { LockFeature } from "../../../src/types/lock";
import type { WaterwayFeatureCollection } from "../../../src/types/geo";
import { applyWaterwayProximityStatus } from "./classifyLocksWaterwayProximity";

function lock(
  operationalStatus: LockFeature["properties"]["operationalStatus"],
  coordinates: [number, number],
  source = "osm",
): LockFeature {
  return {
    type: "Feature",
    id: "lock-1",
    geometry: {
      type: "Point",
      coordinates,
    },
    properties: {
      id: "lock-1",
      name: "Test lock",
      source,
      dataQuality: "auto",
      updatedAt: "2026-01-01T00:00:00.000Z",
      operationalStatus,
    },
  };
}

describe("applyWaterwayProximityStatus", () => {
  it("marks active locks far from waterways as disused", () => {
    const result = applyWaterwayProximityStatus(lock("active", [2.35, 48.85]), 420);

    expect(result.properties.operationalStatus).toBe("disused");
    expect(result.properties.operationalStatusReason).toBe("far_from_navigable_waterway");
  });

  it("keeps active locks near waterways", () => {
    const result = applyWaterwayProximityStatus(lock("active", [2.35, 48.85]), 120);

    expect(result.properties.operationalStatus).toBe("active");
  });

  it("does not downgrade euris registry locks", () => {
    const result = applyWaterwayProximityStatus(lock("active", [2.35, 48.85], "euris"), 900);

    expect(result.properties.operationalStatus).toBe("active");
  });

  it("does not override abandoned locks", () => {
    const result = applyWaterwayProximityStatus(lock("abandoned", [2.35, 48.85]), 900);

    expect(result.properties.operationalStatus).toBe("abandoned");
  });
});

describe("classifyLocksWaterwayProximity", () => {
  it("classifies locks using navigable waterway geometry", async () => {
    const { classifyLocksWaterwayProximity } = await import("./classifyLocksWaterwayProximity");

    const waterways: WaterwayFeatureCollection = {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          id: "canal-1",
          geometry: {
            type: "LineString",
            coordinates: [
              [2.352, 48.856],
              [2.353, 48.857],
            ],
          },
          properties: {
            id: 1,
            type: "way",
            tags: { waterway: "canal", name: "Canal test" },
          },
        },
      ],
    };

    const collection = classifyLocksWaterwayProximity(
      {
        type: "FeatureCollection",
        features: [
          lock("active", [2.3524, 48.8564]),
          lock("active", [2.4, 48.9]),
        ],
      },
      waterways,
    );

    expect(collection.features[0]?.properties.operationalStatus).toBe("active");
    expect(collection.features[1]?.properties.operationalStatus).toBe("disused");
  });
});
