import path from "node:path";
import { writeFile } from "node:fs/promises";
import type { MilestoneFeature } from "../src/types/milestone";
import {
  downloadEurisIencExport,
  extractEurisIencZip,
  fetchEurisIencExportList,
  listS57Files,
} from "./lib/euris/fetchEurisIencExport";
import { parseEurisIencFile } from "./lib/euris/parseEurisIencMilestones";
import {
  vnfEcdisArchivesDirectory,
  vnfEcdisExtractedDirectory,
  vnfMilestonesFile,
} from "./lib/core/dataPaths";

const countryCode = process.argv.find((arg) => arg.startsWith("--country="))?.split("=")[1] ?? "FR";
const skipDownload = process.argv.includes("--skip-download");
const skipExtract = process.argv.includes("--skip-extract");

async function main(): Promise<void> {
  const updatedAt = new Date().toISOString();
  const exportList = await fetchEurisIencExportList();
  const exportInfo = exportList.find((entry) => entry.country === countryCode);

  if (!exportInfo) {
    throw new Error(`No EuRIS IENC export found for country "${countryCode}".`);
  }

  console.log(
    `EuRIS IENC export for ${exportInfo.countryMessage}: ${exportInfo.amountOfMaps} maps (${exportInfo.lastModifiedAtUtc})`,
  );

  const zipPath = path.join(vnfEcdisArchivesDirectory, `${countryCode.toLowerCase()}-ienc.zip`);

  if (!skipDownload) {
    console.log(`Downloading ${zipPath}...`);
    await downloadEurisIencExport(countryCode, zipPath);
  }

  if (!skipExtract) {
    console.log(`Extracting ${zipPath} to ${vnfEcdisExtractedDirectory}...`);
    await extractEurisIencZip(zipPath, vnfEcdisExtractedDirectory);
  }

  const s57Files = await listS57Files(vnfEcdisExtractedDirectory);

  if (s57Files.length === 0) {
    throw new Error(`No S-57 .000 files found under ${vnfEcdisExtractedDirectory}.`);
  }

  const byId = new Map<string, MilestoneFeature>();

  for (const filePath of s57Files) {
    const milestones = await parseEurisIencFile(filePath, updatedAt);

    for (const milestone of milestones) {
      byId.set(milestone.properties.id, milestone);
    }

    console.log(`Parsed ${milestones.length} official PK from ${path.basename(filePath)}`);
  }

  const collection = {
    type: "FeatureCollection" as const,
    features: [...byId.values()],
  };

  await writeFile(vnfMilestonesFile, `${JSON.stringify(collection)}\n`, "utf8");
  console.log(`Wrote ${collection.features.length} official VNF milestones to ${vnfMilestonesFile}`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown fetch error";
  console.error(message);
  process.exit(1);
});
