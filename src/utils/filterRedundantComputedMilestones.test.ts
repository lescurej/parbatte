import { describe, expect, it } from "vitest";
import type { MilestoneFeature } from "../types/milestone";
import { filterRedundantComputedMilestones } from "./filterRedundantComputedMilestones";

function milestone(
  source: MilestoneFeature["properties"]["source"],
  pk: number,
  coordinates: [number, number],
  waterway?: string,
): MilestoneFeature {
  const id = `${source}/${pk}/${coordinates.join(",")}`;

  return {
    type: "Feature",
    id,
    geometry: {
      type: "Point",
      coordinates,
    },
    properties: {
      id,
      pk,
      label: source === "computed" ? `~${pk}` : String(pk),
      waterway,
      source,
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
  };
}

describe("filterRedundantComputedMilestones", () => {
  it("removes computed milestones when an official marker covers the same pk", () => {
    const features = [
      milestone("vnf", 52.1, [2.3522, 48.8566], "Canal Saint-Martin"),
      milestone("computed", 52, [2.3525, 48.8568], "Canal Saint-Martin"),
      milestone("computed", 53, [2.3622, 48.8666], "Canal Saint-Martin"),
    ];

    const filtered = filterRedundantComputedMilestones(features);

    expect(filtered).toHaveLength(2);
    expect(filtered.map((feature) => feature.properties.source)).toEqual(["vnf", "computed"]);
    expect(filtered[1]?.properties.pk).toBe(53);
  });

  it("keeps computed milestones when no official marker matches", () => {
    const features = [
      milestone("computed", 12, [2.3522, 48.8566], "Canal latéral à l'Oise"),
      milestone("computed", 13, [2.3622, 48.8666], "Canal latéral à l'Oise"),
    ];

    expect(filterRedundantComputedMilestones(features)).toHaveLength(2);
  });
});
