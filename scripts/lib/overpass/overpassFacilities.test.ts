import { describe, expect, it } from "vitest";
import {
  classifyOsmFacility,
  isNonNauticalHalteElement,
  osmFacilityToFeature,
} from "./overpassFacilities";

describe("overpassFacilities", () => {
  it("classifies halte nautique names as halt", () => {
    expect(
      classifyOsmFacility({
        leisure: "marina",
        name: "Halte nautique de la Villette",
        "seamark:type": "harbour",
      }),
    ).toBe("halt");
  });

  it("classifies marinas without halte names as marina", () => {
    expect(
      classifyOsmFacility({
        leisure: "marina",
        name: "Port de Boulogne",
        "seamark:type": "harbour",
      }),
    ).toBe("marina");
  });

  it("classifies fuel stations as marina with fuel service", () => {
    const feature = osmFacilityToFeature(
      {
        id: "osm/node/1",
        osmType: "node",
        osmId: 1,
        name: "Fuel station",
        lat: 48,
        lon: 2,
        tags: { waterway: "fuel", name: "Fuel station" },
      },
      "2026-01-01",
    );

    expect(feature.properties.facilityType).toBe("marina");
    expect(feature.properties.services?.fuel).toBe(true);
  });

  it("maps useful OSM contact and dimension tags", () => {
    const feature = osmFacilityToFeature(
      {
        id: "osm/node/2",
        osmType: "node",
        osmId: 2,
        name: "Halte nautique de la Villette",
        lat: 48.88761,
        lon: 2.3774542,
        tags: {
          leisure: "marina",
          name: "Halte nautique de la Villette",
          phone: "+33 1 42 00 00 00",
          website: "https://example.com",
          vhf: "10",
          "addr:street": "Promenade Florence Arthaud",
          "addr:city": "Paris",
          maxlength: "15 m",
          maxdraft: "1.2",
          opening_hours: "Mo-Su 08:00-20:00",
        },
      },
      "2026-01-01",
    );

    expect(feature.properties.facilityType).toBe("halt");
    expect(feature.properties.phone).toBe("+33 1 42 00 00 00");
    expect(feature.properties.website).toBe("https://example.com");
    expect(feature.properties.vhfChannel).toBe("10");
    expect(feature.properties.address).toContain("Paris");
    expect(feature.properties.maxLengthM).toBe(15);
    expect(feature.properties.maxDraughtM).toBe(1.2);
    expect(feature.properties.remark).toBe("Mo-Su 08:00-20:00");
  });

  it("filters childcare halte-garderie false positives", () => {
    expect(
      isNonNauticalHalteElement({
        amenity: "kindergarten",
        name: "Halte-garderie",
      }),
    ).toBe(true);

    expect(
      isNonNauticalHalteElement({
        leisure: "marina",
        name: "Halte nautique de la Villette",
      }),
    ).toBe(false);
  });
});

describe("getOverpassFetchTiles", () => {
  it("subdivides France tiles for safer Overpass queries", async () => {
    const { getOverpassFetchTiles } = await import("../core/overpassTiles");
    const { getFranceTiles } = await import("../core/franceTiles");

    expect(getOverpassFetchTiles(2)).toHaveLength(getFranceTiles().length * 4);
  });
});
