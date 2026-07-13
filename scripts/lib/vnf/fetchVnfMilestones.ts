import { readFile } from "node:fs/promises";
import type { FeatureCollection } from "geojson";
import type { MilestoneFeature } from "../../../src/types/milestone";
import { esriPointToGeoJson } from "../euris/eurisGeometry";
import { fetchEurisArcgis } from "../euris/fetchEurisArcgis";
import { formatMilestoneLabel, parseHectometricPk } from "../milestones/parseMilestonePk";
import { vnfMilestonesFile } from "../core/dataPaths";

type EurisHectometricAttributes = {
  OBJECTID: number;
  OBJECTNAME?: string;
  WW_NAME?: string;
  HECTOM?: string;
  LOCODE?: string;
};

const EURIS_SERVICES = ["locks", "bridges", "terminals"] as const;

function isFranceFeature(attributes: EurisHectometricAttributes): boolean {
  return !attributes.LOCODE || attributes.LOCODE.startsWith("FR");
}

function eurisFeatureToMilestone(
  service: string,
  feature: { attributes: EurisHectometricAttributes; geometry?: Record<string, unknown> },
  updatedAt: string,
): MilestoneFeature | null {
  const attributes = feature.attributes;
  const pk = parseHectometricPk(attributes.HECTOM);

  if (pk === null || !isFranceFeature(attributes)) {
    return null;
  }

  const geometry = esriPointToGeoJson(feature.geometry as { x: number; y: number } | undefined);

  if (!geometry) {
    return null;
  }

  const id = `euris/${service}/${attributes.OBJECTID}`;

  return {
    type: "Feature",
    id,
    geometry,
    properties: {
      id,
      pk,
      label: formatMilestoneLabel(pk),
      waterway: attributes.WW_NAME || attributes.OBJECTNAME,
      source: "vnf",
      updatedAt,
    },
  };
}

async function fetchEurisVnfMilestones(updatedAt: string): Promise<MilestoneFeature[]> {
  const byId = new Map<string, MilestoneFeature>();

  for (const service of EURIS_SERVICES) {
    const features = await fetchEurisArcgis<EurisHectometricAttributes>({
      service,
      where: "HECTOM IS NOT NULL AND HECTOM <> ''",
    });

    for (const feature of features) {
      const milestone = eurisFeatureToMilestone(service, feature, updatedAt);

      if (milestone) {
        byId.set(milestone.properties.id, milestone);
      }
    }

    console.log(`Fetched ${features.length} EuRIS ${service} records with HECTOM`);
  }

  return [...byId.values()];
}

async function loadVnfEcdisMilestones(updatedAt: string): Promise<MilestoneFeature[]> {
  try {
    const raw = await readFile(vnfMilestonesFile, "utf8");
    const collection = JSON.parse(raw) as FeatureCollection;
    const milestones = collection.features as MilestoneFeature[];

    console.log(`Loaded ${milestones.length} VNF ECDIS milestones from ${vnfMilestonesFile}`);

    return milestones.map((feature) => ({
      ...feature,
      properties: {
        ...feature.properties,
        updatedAt,
      },
    }));
  } catch {
    console.log(`No VNF ECDIS milestones at ${vnfMilestonesFile}`);
    return [];
  }
}

export async function fetchAllVnfMilestones(updatedAt: string): Promise<MilestoneFeature[]> {
  const [euris, ecdis] = await Promise.all([
    fetchEurisVnfMilestones(updatedAt),
    loadVnfEcdisMilestones(updatedAt),
  ]);
  const byId = new Map<string, MilestoneFeature>();

  for (const feature of [...euris, ...ecdis]) {
    byId.set(feature.properties.id, feature);
  }

  return [...byId.values()];
}
