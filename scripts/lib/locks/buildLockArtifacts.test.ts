import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { LockFeatureCollection } from "../../../src/types/lock";
import { getFranceTiles } from "../core/franceTiles";
import { writeLockArtifacts } from "./buildLockArtifacts";

const temporaryDirectories: string[] = [];

afterEach(async () => {
  await Promise.all(
    temporaryDirectories.splice(0).map((directory) =>
      rm(directory, { recursive: true, force: true }),
    ),
  );
});

describe("lock artifacts", () => {
  it("builds map tiles and a searchable national index", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "parbatte-locks-"));
    temporaryDirectories.push(directory);
    const collection: LockFeatureCollection = {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          geometry: { type: "Point", coordinates: [2, 48] },
          properties: {
            id: "lock-1",
            name: "Test lock",
            waterway: "Canal du Midi",
            source: "test",
            dataQuality: "verified",
            updatedAt: "2026-01-01",
            operationalStatus: "active",
            operationalStatusReason: "default_active",
            phone: "0102030405",
          },
        },
      ],
    };

    await writeLockArtifacts(collection, directory);

    const search = JSON.parse(
      await readFile(path.join(directory, "locks-search.geojson"), "utf8"),
    ) as LockFeatureCollection;
    expect(search.features).toHaveLength(1);
    expect(search.features[0]?.properties.phone).toBe("0102030405");

    const tileFiles = await readdir(path.join(directory, "locks-tiles"));
    expect(tileFiles).toHaveLength(12);

    for (const tile of getFranceTiles()) {
      const artifact = JSON.parse(
        await readFile(path.join(directory, "locks-tiles", `${tile.id}.geojson`), "utf8"),
      ) as LockFeatureCollection;

      for (const feature of artifact.features) {
        expect(feature.geometry.type).toBe("Point");
        expect(feature.properties.operationalStatusReason).toBeUndefined();
      }
    }
  });
});
