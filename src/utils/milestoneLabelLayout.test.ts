import { describe, expect, it } from "vitest";
import { getFallbackMilestoneLabelLayout, getMilestoneLabelLayout } from "./milestoneLabelLayout";

describe("getMilestoneLabelLayout", () => {
  it("offsets text diagonally away from the waterway side", () => {
    const map = {
      getZoom: () => 14,
      project: (coordinates: [number, number]) => {
        if (coordinates[0] === 2) {
          return { x: 120, y: 100 };
        }

        return { x: 100, y: 100 };
      },
    };

    const layout = getMilestoneLabelLayout(map as never, 1, 48, 2, 48);

    expect(layout.textAnchor).toBe("center");
    expect(layout.textOffset[0]).toBeGreaterThan(0);
    expect(layout.textOffset[1]).toBe(0);
  });

  it("offsets text upward when the label side is north on screen", () => {
    const map = {
      getZoom: () => 14,
      project: (coordinates: [number, number]) => {
        if (coordinates[1] === 49) {
          return { x: 100, y: 80 };
        }

        return { x: 100, y: 100 };
      },
    };

    const layout = getMilestoneLabelLayout(map as never, 1, 48, 1, 49);

    expect(layout.textAnchor).toBe("center");
    expect(layout.textOffset[1]).toBeLessThan(0);
  });
});

describe("getFallbackMilestoneLabelLayout", () => {
  it("offsets text above the anchor", () => {
    const layout = getFallbackMilestoneLabelLayout(14);

    expect(layout.textAnchor).toBe("center");
    expect(layout.textOffset[1]).toBeLessThan(0);
  });
});
