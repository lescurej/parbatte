import { describe, expect, it } from "vitest";
import {
  addSearchHistoryEntry,
  getSearchHistoryKey,
  type SearchHistoryEntry,
} from "./searchHistory";

const lockEntry: SearchHistoryEntry = {
  kind: "lock",
  id: "lock-1",
  title: "Écluse de Saint-Jean",
};

const placeEntry: SearchHistoryEntry = {
  kind: "place",
  id: "photon-1",
  title: "Porte de la Villette",
  place: {
    id: "photon-1",
    name: "Porte de la Villette",
    subtitle: "Paris",
    coordinates: [2.385, 48.897],
    placeType: "place",
    score: 95,
  },
};

describe("search history", () => {
  it("builds stable history keys", () => {
    expect(getSearchHistoryKey(lockEntry)).toBe("lock-lock-1");
  });

  it("moves duplicate entries to the top", () => {
    const next = addSearchHistoryEntry(
      [placeEntry, { kind: "facility", id: "f-1", title: "Port de l'Étoile" }],
      lockEntry,
    );

    expect(next.map((entry) => entry.id)).toEqual(["lock-1", "photon-1", "f-1"]);
  });

  it("promotes an existing entry without duplicating it", () => {
    const next = addSearchHistoryEntry([placeEntry, lockEntry], placeEntry);

    expect(next).toHaveLength(2);
    expect(next[0]?.id).toBe("photon-1");
  });
});
