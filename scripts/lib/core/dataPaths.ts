import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const scriptsDirectory = path.resolve(scriptDirectory, "../..");
const projectRoot = path.resolve(scriptsDirectory, "..");

export const publicDataDirectory = path.join(projectRoot, "public/data");
export const generatedDataDirectory = path.join(scriptsDirectory, "data/generated");

export const locksFranceFile = path.join(generatedDataDirectory, "locks-france.geojson");
export const facilitiesFranceFile = path.join(generatedDataDirectory, "facilities-france.geojson");
export const facilitiesNavigationFile = path.join(
  generatedDataDirectory,
  "facilities-navigation.geojson",
);
export const waterwaysFranceFile = path.join(generatedDataDirectory, "waterways-france.geojson");
export const milestonesFranceFile = path.join(generatedDataDirectory, "milestones-france.geojson");

const vnfDataDirectory = path.join(scriptsDirectory, "data");
const vnfEcdisDirectory = path.join(vnfDataDirectory, "vnf-ecdis");
export const vnfEcdisArchivesDirectory = path.join(vnfEcdisDirectory, "archives");
export const vnfEcdisExtractedDirectory = path.join(vnfEcdisDirectory, "raw", "extracted");
export const vnfMilestonesFile = path.join(vnfEcdisDirectory, "fr-milestones.geojson");

export const waterwaysTilesDirectory = path.join(publicDataDirectory, "waterways-tiles");
