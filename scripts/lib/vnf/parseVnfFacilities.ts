export type VnfFacilityRecord = {
  name: string;
  waterwayHint?: string;
  facilityType: "halt" | "terminal" | "marina" | "mooring";
  sourcePdf: string;
};

const HALTE_PATTERN =
  /(?:halte\s+fluviale(?:\s+de)?|halte\s+de|port\s+de\s+plaisance(?:\s+de)?|mouillage(?:\s+de)?)\s+(.{3,80})/i;
const CANAL_HINT_PATTERN = /(?:canal|rivière|fleuve|voie navigable)\s+(?:de\s+|du\s+|d[''])?([A-Za-zÀ-ÿ0-9' -]{3,60})/i;
const INVALID_NAME_PATTERN =
  /page\s+\d|sommaire|table des matières|navigation|recommand|secteur|pk\s+\d{2,}/i;

function cleanName(value: string): string {
  return value
    .replaceAll("’", "'")
    .replace(/\s+/g, " ")
    .replace(/[|,.;:]+$/g, "")
    .trim();
}

function isValidName(name: string): boolean {
  return name.length >= 3 && name.length <= 80 && !INVALID_NAME_PATTERN.test(name);
}

function detectFacilityType(line: string): VnfFacilityRecord["facilityType"] {
  if (/port\s+de\s+plaisance/i.test(line)) {
    return "marina";
  }

  if (/mouillage/i.test(line)) {
    return "mooring";
  }

  return "halt";
}

export function parseVnfFacilities(text: string, sourcePdf: string): VnfFacilityRecord[] {
  const records = new Map<string, VnfFacilityRecord>();
  let currentWaterway: string | undefined;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();

    if (!line) {
      continue;
    }

    const canalMatch = line.match(CANAL_HINT_PATTERN);

    if (canalMatch) {
      currentWaterway = cleanName(canalMatch[1]);
    }

    const halteMatch = line.match(HALTE_PATTERN);

    if (!halteMatch) {
      continue;
    }

    const name = cleanName(halteMatch[1]);

    if (!isValidName(name)) {
      continue;
    }

    const key = `${name.toLowerCase()}|${currentWaterway || ""}`;
    const facilityType = detectFacilityType(line);

    records.set(key, {
      name,
      waterwayHint: currentWaterway,
      facilityType,
      sourcePdf,
    });
  }

  return [...records.values()];
}

export function dedupeVnfFacilities(records: VnfFacilityRecord[]): VnfFacilityRecord[] {
  const byName = new Map<string, VnfFacilityRecord>();

  for (const record of records) {
    const key = record.name.toLowerCase();
    const existing = byName.get(key);

    if (!existing) {
      byName.set(key, record);
      continue;
    }

    byName.set(key, {
      ...existing,
      waterwayHint: existing.waterwayHint || record.waterwayHint,
      sourcePdf: existing.sourcePdf.includes(record.sourcePdf)
        ? existing.sourcePdf
        : `${existing.sourcePdf},${record.sourcePdf}`,
    });
  }

  return [...byName.values()];
}
