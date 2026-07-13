import { describe, expect, it } from "vitest";
import { classifyOperationalStatus } from "./classifyOperationalStatus";

describe("operational status classification", () => {
  it("prioritizes explicit abandoned tags", () => {
    expect(
      classifyOperationalStatus({
        name: "Test lock",
        source: "osm",
        tags: { abandoned: "yes", lock: "yes" },
        coordinates: [2, 48],
      }).operationalStatus,
    ).toBe("abandoned");
  });

  it("marks coordinates outside France as foreign", () => {
    expect(
      classifyOperationalStatus({
        name: "Test lock",
        source: "osm",
        coordinates: [20, 48],
      }).operationalStatus,
    ).toBe("foreign");
  });
});
