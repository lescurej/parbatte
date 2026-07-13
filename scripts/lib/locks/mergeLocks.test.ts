import { describe, expect, it } from "vitest";
import type { LockFeatureCollection } from "../../../src/types/lock";
import type { RawOsmLock } from "../overpass/overpassLocks";
import { mergeLocks } from "./mergeLocks";

const updatedAt = "2026-07-13T00:00:00.000Z";

function buildSaintMartinOsmLock(
  id: string,
  name: string,
  lon: number,
  lat: number,
  options?: { includeWay?: boolean },
): RawOsmLock[] {
  const locks: RawOsmLock[] = [
    {
      id,
      osmType: "node",
      osmId: Number.parseInt(id.replace(/\D/g, ""), 10),
      name,
      waterway: undefined,
      lon,
      lat,
      tags: {
        waterway: "lock_gate",
        lock_name: name,
        canal: "canal",
      },
    },
  ];

  if (options?.includeWay !== false) {
    locks.push({
      id: `${id.replace("node", "way")}-segment`,
      osmType: "way",
      osmId: Number.parseInt(id.replace(/\D/g, ""), 10) + 1_000_000,
      name,
      waterway: "Canal Saint-Martin",
      lon: lon - 0.00015,
      lat: lat - 0.00018,
      tags: {
        lock: "yes",
        lock_name: name,
        name: "Canal Saint-Martin",
        waterway: "canal",
      },
    });
  }

  return locks;
}

describe("mergeLocks", () => {
  it("keeps Saint-Martin double-lock chambers as separate features", () => {
    const osmLocks: RawOsmLock[] = [
      ...buildSaintMartinOsmLock("osm/node/1", "Écluse n°1 de La Villette", 2.3710595, 48.8838398),
      ...buildSaintMartinOsmLock("osm/node/2", "Écluse n°2 de La Villette", 2.37046, 48.88314),
      ...buildSaintMartinOsmLock("osm/node/3", "Écluse n°3 des Morts", 2.36601, 48.87798),
      ...buildSaintMartinOsmLock("osm/node/4", "Écluse n°4 des Morts", 2.3657168, 48.8776386),
      ...buildSaintMartinOsmLock("osm/node/5", "Écluse n°5 des Récollets", 2.3633161, 48.8739025),
      ...buildSaintMartinOsmLock("osm/node/6", "Écluse n°6 des Récollets", 2.36387, 48.8732),
      ...buildSaintMartinOsmLock("osm/node/7", "Écluse n°7 du Temple", 2.3668239, 48.8694015),
      ...buildSaintMartinOsmLock("osm/node/8", "Écluse n°8 du Temple", 2.3671, 48.86904),
      ...buildSaintMartinOsmLock("osm/node/9", "Écluse n°9 de l'Arsenal", 2.3657, 48.8469),
    ];

    const collection = mergeLocks(osmLocks, { type: "FeatureCollection", features: [] }, updatedAt);
    const names = collection.features
      .map((feature) => feature.properties.name)
      .sort((left, right) => left.localeCompare(right));

    expect(names).toEqual([
      "Écluse n°1 de La Villette",
      "Écluse n°2 de La Villette",
      "Écluse n°3 des Morts",
      "Écluse n°4 des Morts",
      "Écluse n°5 des Récollets",
      "Écluse n°6 des Récollets",
      "Écluse n°7 du Temple",
      "Écluse n°8 du Temple",
      "Écluse n°9 de l'Arsenal",
    ]);

    expect(
      collection.features.every((feature) => feature.properties.waterway === "Canal Saint-Martin"),
    ).toBe(true);
  });

  it("still merges duplicate records for the same lock from different sources", () => {
    const osmLocks: RawOsmLock[] = [
      ...buildSaintMartinOsmLock("osm/node/100", "Écluse n°4 des Morts", 2.3657168, 48.8776386, {
        includeWay: false,
      }),
    ];
    const eurisCollection: LockFeatureCollection = {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          id: "euris/lock/4",
          geometry: {
            type: "Point",
            coordinates: [2.36572, 48.87764],
          },
          properties: {
            id: "euris/lock/4",
            name: "Écluse n°4 des Morts",
            waterway: "Canal Saint-Martin",
            phone: "01 23 45 67 89",
            source: "euris",
            dataQuality: "verified",
            updatedAt,
          },
        },
      ],
    };

    const collection = mergeLocks(osmLocks, eurisCollection, updatedAt);

    expect(collection.features).toHaveLength(1);
    expect(collection.features[0]?.properties.source).toBe("osm,euris");
    expect(collection.features[0]?.properties.phone).toBe("01 23 45 67 89");
  });
});
