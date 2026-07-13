import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { FacilityFeatureCollection } from "../../../src/types/facility";
import { getFranceTiles } from "../core/franceTiles";
import { writeFacilityArtifacts } from "./buildFacilityArtifacts";

const temporaryDirectories: string[] = [];

afterEach(async () => {
  await Promise.all(
    temporaryDirectories.splice(0).map((directory) =>
      rm(directory, { recursive: true, force: true }),
    ),
  );
});

describe("facility artifacts", () => {
  it("builds clipped tiles and a searchable national index", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "parbatte-facilities-"));
    temporaryDirectories.push(directory);
    const collection: FacilityFeatureCollection = {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          geometry: { type: "Point", coordinates: [2, 48] },
          properties: {
            id: "marina",
            name: "Test marina",
            facilityType: "marina",
            source: "test",
            updatedAt: "2026-01-01",
          },
        },
        {
          type: "Feature",
          geometry: { type: "LineString", coordinates: [[-6, 48], [10, 48]] },
          properties: {
            id: "berth",
            name: "Test berth",
            facilityType: "berth",
            source: "test",
            updatedAt: "2026-01-01",
          },
        },
      ],
    };

    await writeFacilityArtifacts(collection, directory);

    const search = JSON.parse(
      await readFile(path.join(directory, "facilities-search.geojson"), "utf8"),
    ) as FacilityFeatureCollection;
    expect(search.features.map((feature) => feature.properties.id)).toEqual(["marina", "berth"]);

    for (const tile of getFranceTiles()) {
      const artifact = JSON.parse(
        await readFile(
          path.join(directory, "facilities-tiles", `${tile.id}.geojson`),
          "utf8",
        ),
      ) as FacilityFeatureCollection;

      for (const feature of artifact.features) {
        const coordinates =
          feature.geometry.type === "Point"
            ? [feature.geometry.coordinates]
            : feature.geometry.coordinates;

        for (const [longitude, latitude] of coordinates) {
          expect(longitude).toBeGreaterThanOrEqual(tile.west - 1e-9);
          expect(longitude).toBeLessThanOrEqual(tile.east + 1e-9);
          expect(latitude).toBeGreaterThanOrEqual(tile.south - 1e-9);
          expect(latitude).toBeLessThanOrEqual(tile.north + 1e-9);
        }
      }
    }

    expect((await readdir(path.join(directory, "facilities-tiles"))).length).toBe(12);
  });
});
