import type { Map } from "maplibre-gl";
import { describe, expect, it } from "vitest";
import {
  getMilestoneColor,
  getVisibleMilestoneTileIds,
  MILESTONES_MIN_ZOOM,
} from "./milestoneTiles";
import {
  getVisibleWaterwayTileKeys,
  getWaterwayTileLevel,
  makeWaterwayTileKey,
} from "./waterwaysTiles";

function createMap(zoom: number): Map {
  return {
    getZoom: () => zoom,
    getBounds: () => ({
      getSouth: () => 47,
      getWest: () => 1,
      getNorth: () => 49,
      getEast: () => 3,
    }),
  } as unknown as Map;
}

describe("runtime tile selection", () => {
  it("switches waterway detail level at the configured zoom", () => {
    expect(getWaterwayTileLevel(8)).toBe("overview");
    expect(getWaterwayTileLevel(9)).toBe("detail");
    expect(makeWaterwayTileKey("detail", "tile-2-1")).toBe("detail:tile-2-1");
    expect(getVisibleWaterwayTileKeys(createMap(9))).toContain("detail:tile-2-1");
  });

  it("selects milestone tiles and source colors", () => {
    expect(MILESTONES_MIN_ZOOM).toBe(12);
    expect(getVisibleMilestoneTileIds(createMap(12))).toContain("tile-2-1");
    expect(getMilestoneColor("vnf")).toBe("#2563eb");
  });
});
