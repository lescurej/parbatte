import { describe, expect, it } from "vitest";
import {
  buildBanPlaceName,
  mapBanFeature,
  mapPhotonFeature,
  mergePlaceResults,
  resolveBanPlaceType,
  scoreBanPlaceResult,
  scorePlaceTextMatch,
} from "./geocodeSearch";

describe("geocode search", () => {
  it("maps BAN municipality results to cities", () => {
    const result = mapBanFeature("lyon", {
      type: "Feature",
      geometry: { type: "Point", coordinates: [4.835, 45.758] },
      properties: {
        id: "69123",
        label: "Lyon",
        name: "Lyon",
        type: "municipality",
        score: 0.96,
        city: "Lyon",
        context: "69, Rhône, Auvergne-Rhône-Alpes",
      },
    });

    expect(result).toMatchObject({
      name: "Lyon",
      subtitle: "69, Rhône, Auvergne-Rhône-Alpes",
      placeType: "city",
      coordinates: [4.835, 45.758],
    });
  });

  it("maps BAN street results", () => {
    const result = mapBanFeature("rue de rivoli", {
      type: "Feature",
      geometry: { type: "Point", coordinates: [2.3362, 48.862442] },
      properties: {
        id: "75101_8249",
        label: "Rue de Rivoli 75001 Paris",
        name: "Rue de Rivoli",
        type: "street",
        score: 0.97,
        street: "Rue de Rivoli",
        city: "Paris",
        postcode: "75001",
      },
    });

    expect(result).toMatchObject({
      name: "Rue de Rivoli",
      subtitle: "Paris, 75001",
      placeType: "street",
    });
  });

  it("maps BAN housenumber results to addresses", () => {
    expect(resolveBanPlaceType("housenumber")).toBe("address");
    expect(
      buildBanPlaceName(
        {
          id: "75104_8249_00010",
          label: "10 Rue de Rivoli 75004 Paris",
          name: "10 Rue de Rivoli",
          type: "housenumber",
          score: 0.97,
          housenumber: "10",
          street: "Rue de Rivoli",
          city: "Paris",
          postcode: "75004",
        },
        "address",
      ),
    ).toBe("10 Rue de Rivoli");
  });

  it("maps Photon station results for landmark queries", () => {
    const result = mapPhotonFeature("porte de la villette", {
      type: "Feature",
      geometry: { type: "Point", coordinates: [2.385591, 48.8974039] },
      properties: {
        osm_type: "N",
        osm_id: 264778142,
        osm_key: "railway",
        osm_value: "station",
        type: "house",
        name: "Porte de la Villette",
        street: "Avenue Corentin Cariou",
        city: "Paris",
        postcode: "75019",
        countrycode: "FR",
      },
    }, 0);

    expect(result).toMatchObject({
      name: "Porte de la Villette",
      subtitle: "Avenue Corentin Cariou, Paris, 75019",
      placeType: "place",
      score: 95,
    });
  });

  it("matches multi-word queries against labels", () => {
    expect(
      scorePlaceTextMatch(
        "porte de la villette",
        ["Avenue de la Porte de la Villette", "Avenue de la Porte de la Villette 75019 Paris"],
        40,
      ),
    ).toBeGreaterThanOrEqual(78);
  });

  it("boosts exact query matches in scoring", () => {
    expect(
      scoreBanPlaceResult(
        "lyon",
        {
          id: "69123",
          label: "Lyon",
          name: "Lyon",
          type: "municipality",
          score: 0.5,
        },
        "city",
      ),
    ).toBe(95);
  });

  it("keeps the best duplicate place result", () => {
    const merged = mergePlaceResults([
      {
        id: "ban-1",
        name: "Porte de la Villette",
        subtitle: "Paris",
        coordinates: [2.385, 48.897],
        placeType: "street",
        score: 70,
      },
      {
        id: "photon-1",
        name: "Porte de la Villette",
        subtitle: "Paris, 75019",
        coordinates: [2.386, 48.898],
        placeType: "place",
        score: 95,
      },
    ]);

    expect(merged).toHaveLength(1);
    expect(merged[0]?.score).toBe(95);
  });
});
