import { describe, expect, it } from "vitest";
import { getBridgeCategoryLabel, getFacilityDisplayName } from "./facilityDisplayName";

describe("getFacilityDisplayName", () => {
  it("translates generic bridge names", () => {
    expect(getFacilityDisplayName("fr", "Bridge", "bridge")).toBe("Pont");
    expect(getFacilityDisplayName("en", "Bridge", "bridge")).toBe("Bridge");
    expect(getFacilityDisplayName("fr", "", "bridge")).toBe("Pont");
  });

  it("translates generated bridge names", () => {
    expect(getFacilityDisplayName("fr", "Bridge 005182", "bridge")).toBe("Pont 005182");
    expect(getFacilityDisplayName("fr", "Bridge — Canal du Rhône", "bridge")).toBe("Pont — Canal du Rhône");
  });

  it("translates generic facility names by type", () => {
    expect(getFacilityDisplayName("fr", "Facility", "marina")).toBe("Port de plaisance");
    expect(getFacilityDisplayName("fr", "Marina", "marina")).toBe("Port de plaisance");
    expect(getFacilityDisplayName("fr", "Facility", "terminal")).toBe("Port / terminal");
    expect(getFacilityDisplayName("fr", "Berth 49", "berth")).toBe("Poste d'amarrage 49");
  });

  it("keeps named facilities unchanged", () => {
    expect(getFacilityDisplayName("fr", "Pont de l'Europe", "bridge")).toBe("Pont de l'Europe");
    expect(getFacilityDisplayName("fr", "Terminal 1 de Gennevilliers - Panzani", "terminal")).toBe(
      "Terminal 1 de Gennevilliers - Panzani",
    );
  });
});

describe("getBridgeCategoryLabel", () => {
  it("translates known bridge categories", () => {
    expect(getBridgeCategoryLabel("fr", "viaduct")).toBe("Viaduc");
    expect(getBridgeCategoryLabel("fr", "movable")).toBe("Pont mobile");
  });

  it("keeps unknown categories unchanged", () => {
    expect(getBridgeCategoryLabel("fr", "custom-type")).toBe("custom-type");
  });
});
