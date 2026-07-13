import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

function validateJson(value: unknown): void {
  if (!value || typeof value !== "object") {
    throw new Error("JSON output must be an object.");
  }

  const record = value as Record<string, unknown>;

  if (record.type === "FeatureCollection" && !Array.isArray(record.features)) {
    throw new Error("GeoJSON FeatureCollection output must contain a features array.");
  }
}

export async function writeJsonFile(
  filePath: string,
  value: unknown,
  options: { pretty?: boolean } = {},
): Promise<void> {
  validateJson(value);
  const directory = path.dirname(filePath);
  const temporaryPath = path.join(
    directory,
    `.${path.basename(filePath)}.${process.pid}.${Date.now()}.tmp`,
  );
  const serialized = `${JSON.stringify(value, null, options.pretty === false ? undefined : 2)}\n`;

  JSON.parse(serialized);
  await mkdir(directory, { recursive: true });

  try {
    await writeFile(temporaryPath, serialized, "utf8");
    await rename(temporaryPath, filePath);
  } catch (error) {
    await rm(temporaryPath, { force: true });
    throw error;
  }
}
