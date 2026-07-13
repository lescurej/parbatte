import { readFile } from "node:fs/promises";
import path from "node:path";
import { parseS57, toGeoJSON } from "@s57-parser/s57";
import type { Feature, FeatureCollection, Geometry, Point } from "geojson";
import type { MilestoneFeature } from "../../../src/types/milestone";
import {
  getInlandWtwdis,
  INLAND_DISMAR_OBJL,
  isInlandDistanceMarkObject,
  readS57ArrayBuffer,
} from "../vnf/inlandS57";
import { formatMilestoneLabel, parseHectometricPk } from "../milestones/parseMilestonePk";

function getWaterwayName(properties: Record<string, unknown>): string {
  return String(
    properties.OBJNAM ??
      properties.NOBJNM ??
      properties.ATTL_116 ??
      properties.ATTL_302 ??
      properties.waterway ??
      "",
  ).trim();
}

function s57FeatureToMilestone(
  feature: Feature<Geometry, Record<string, unknown>>,
  sourceFile: string,
  updatedAt: string,
): MilestoneFeature | null {
  if (feature.geometry.type !== "Point") {
    return null;
  }

  const properties = feature.properties || {};
  const objl = Number(properties.OBJL ?? properties.objl ?? 0);

  if (!isInlandDistanceMarkObject(objl)) {
    return null;
  }

  const pk = parseHectometricPk(getInlandWtwdis(properties));

  if (pk === null) {
    return null;
  }

  const rcid = String(properties.RCID ?? properties.FIDN ?? properties.id ?? pk);
  const id = `vnf-ecdis/${path.basename(sourceFile, path.extname(sourceFile))}/${rcid}`;

  return {
    type: "Feature",
    id,
    geometry: feature.geometry as Point,
    properties: {
      id,
      pk,
      label: formatMilestoneLabel(pk),
      waterway: getWaterwayName(properties) || undefined,
      source: "vnf",
      updatedAt,
    },
  };
}

export async function parseEurisIencFile(
  filePath: string,
  updatedAt: string,
): Promise<MilestoneFeature[]> {
  const fileBytes = await readFile(filePath);
  const dataset = parseS57(readS57ArrayBuffer(fileBytes));
  const collection = toGeoJSON(dataset, [INLAND_DISMAR_OBJL, 132]) as FeatureCollection<
    Geometry,
    Record<string, unknown>
  >;
  const fileName = path.basename(filePath);

  return collection.features
    .filter((feature) => feature.geometry?.type === "Point")
    .map((feature) => s57FeatureToMilestone(feature, fileName, updatedAt))
    .filter((feature): feature is MilestoneFeature => feature !== null);
}
