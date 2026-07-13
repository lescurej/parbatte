import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dedupeVnfFacilities, parseVnfFacilities, type VnfFacilityRecord } from "./parseVnfFacilities";
import { fetchPdfText } from "./fetchPdfText";
import { VNF_BATELLERIE_PDFS } from "./vnfBatelleriePdfs";
import { writeJsonFile } from "../core/writeJsonFile";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const cacheFile = path.resolve(scriptDirectory, "../data/vnf-facilities.json");

export async function getVnfFacilities(options?: { refresh?: boolean }): Promise<VnfFacilityRecord[]> {
  if (!options?.refresh) {
    try {
      const cached = await readFile(cacheFile, "utf8");
      const payload = JSON.parse(cached) as { facilities?: VnfFacilityRecord[] };

      if (Array.isArray(payload.facilities) && payload.facilities.length > 0) {
        console.log(`Loaded ${payload.facilities.length} cached VNF facilities`);
        return payload.facilities;
      }
    } catch {
      // Build cache below.
    }
  }

  const records: VnfFacilityRecord[] = [];

  for (const pdf of VNF_BATELLERIE_PDFS) {
    console.log(`Parsing ${pdf.label}...`);
    const text = await fetchPdfText(pdf.url);
    const parsed = parseVnfFacilities(text, pdf.id);
    console.log(`Extracted ${parsed.length} facilities from ${pdf.id}`);
    records.push(...parsed);
  }

  const deduped = dedupeVnfFacilities(records);
  await writeJsonFile(cacheFile, {
    updatedAt: new Date().toISOString(),
    facilities: deduped,
  });

  return deduped;
}
