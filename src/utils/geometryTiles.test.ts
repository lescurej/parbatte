import { describe, expect, it } from "vitest";
import { clipLineStringToBounds, clipSegmentToBounds } from "./geometryTiles";

const bounds = { west: 0, south: 0, east: 10, north: 10 };

describe("geometry tile clipping", () => {
  it("keeps a segment crossing a tile without an interior vertex", () => {
    expect(clipSegmentToBounds([-5, 5], [15, 5], bounds)).toEqual([
      [0, 5],
      [10, 5],
    ]);
  });

  it("clips disjoint line fragments to the tile", () => {
    expect(
      clipLineStringToBounds(
        [
          [-5, 2],
          [15, 2],
          [15, 8],
          [-5, 8],
        ],
        bounds,
      ),
    ).toEqual([
      [
        [0, 2],
        [10, 2],
      ],
      [
        [10, 8],
        [0, 8],
      ],
    ]);
  });

  it("rejects segments outside the tile", () => {
    expect(clipSegmentToBounds([-5, -5], [-1, -1], bounds)).toBeNull();
  });
});
