import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readdir } from "node:fs/promises";

const execFileAsync = promisify(execFile);

const EURIS_IENC_EXPORT_URL = "https://www.eurisportal.eu/AWFIENC/api/IENC/DownloadIENCExportFile";
const EURIS_IENC_EXPORT_LIST_URL = "https://www.eurisportal.eu/AWFIENC/api/IENC/GetIENCExportFiles";

type IencExportFile = {
  country: string;
  countryMessage: string;
  amountOfMaps: number;
  lastModifiedAtUtc: string;
};

export async function fetchEurisIencExportList(): Promise<IencExportFile[]> {
  const response = await fetch(EURIS_IENC_EXPORT_LIST_URL);

  if (!response.ok) {
    throw new Error(`EuRIS IENC export list failed with status ${response.status}.`);
  }

  return (await response.json()) as IencExportFile[];
}

async function isZipFile(filePath: string): Promise<boolean> {
  const { stdout } = await execFileAsync("file", ["-b", filePath]);
  return stdout.toLowerCase().includes("zip archive");
}

export async function downloadEurisIencExport(
  countryCode: string,
  outputZipPath: string,
): Promise<void> {
  await mkdir(path.dirname(outputZipPath), { recursive: true });

  const response = await fetch(`${EURIS_IENC_EXPORT_URL}?country=${encodeURIComponent(countryCode)}`);

  if (!response.ok) {
    throw new Error(`EuRIS IENC export download failed with status ${response.status}.`);
  }

  const bytes = Buffer.from(await response.arrayBuffer());
  await writeFile(outputZipPath, bytes);

  if (!(await isZipFile(outputZipPath))) {
    throw new Error(`EuRIS IENC export for ${countryCode} is not a zip archive.`);
  }
}

export async function extractEurisIencZip(zipPath: string, outputDirectory: string): Promise<void> {
  await mkdir(outputDirectory, { recursive: true });
  await execFileAsync("unzip", ["-o", zipPath, "-d", outputDirectory]);
}

export async function listS57Files(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await listS57Files(entryPath)));
      continue;
    }

    if (entry.isFile() && entry.name.toLowerCase().endsWith(".000")) {
      files.push(entryPath);
    }
  }

  return files.sort();
}
