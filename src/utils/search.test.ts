import { describe, expect, it } from "vitest";
import type { FacilityPointFeature } from "../types/facility";
import type { LockFeature } from "../types/lock";
import { buildFacilitySearchIndex, searchFacilityIndex } from "./facilitySearch";
import { buildLockSearchIndex, searchLockIndex } from "./lockSearch";

const lock: LockFeature = {
  type: "Feature",
  geometry: { type: "Point", coordinates: [2, 48] },
  properties: {
    id: "lock-1",
    name: "Écluse de Saint-Jean",
    waterway: "Canal du Midi",
    source: "test",
    dataQuality: "verified",
    updatedAt: "2026-01-01",
  },
};

const facility: FacilityPointFeature = {
  type: "Feature",
  geometry: { type: "Point", coordinates: [2, 48] },
  properties: {
    id: "facility-1",
    name: "Port de l'Étoile",
    facilityType: "marina",
    waterway: "Canal du Midi",
    source: "test",
    updatedAt: "2026-01-01",
  },
};

describe("search indexes", () => {
  it("matches normalized lock names and waterways", () => {
    const index = buildLockSearchIndex([lock]);

    expect(searchLockIndex(index, "saint jean")[0]?.feature).toBe(lock);
    expect(searchLockIndex(index, "canal midi")[0]?.feature).toBe(lock);
  });

  it("matches normalized facility names", () => {
    const index = buildFacilitySearchIndex([facility]);

    expect(searchFacilityIndex(index, "etoile")[0]?.feature).toBe(facility);
  });

  it("matches halte names and remarks for berths", () => {
    const halt: FacilityPointFeature = {
      type: "Feature",
      geometry: { type: "Point", coordinates: [2.3774542, 48.88761] },
      properties: {
        id: "halt-villette",
        name: "Halte nautique de la Villette",
        facilityType: "halt",
        source: "test",
        updatedAt: "2026-01-01",
      },
    };
    const berth: FacilityPointFeature = {
      type: "Feature",
      geometry: { type: "Point", coordinates: [3, 43] },
      properties: {
        id: "berth-beziers",
        name: "Halte de Beziers",
        facilityType: "berth",
        remark: "Halte nautique de Beziers",
        source: "test",
        updatedAt: "2026-01-01",
      },
    };
    const index = buildFacilitySearchIndex([halt, berth]);

    expect(searchFacilityIndex(index, "villette")[0]?.feature).toBe(halt);
    expect(searchFacilityIndex(index, "beziers")[0]?.feature).toBe(berth);
  });
});
