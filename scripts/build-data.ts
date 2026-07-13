import { access } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { vnfMilestonesFile } from "./lib/core/dataPaths";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const refreshSources = process.argv.includes("--refresh");
const refreshVnf = process.argv.includes("--refresh-vnf");

async function runScript(script: string, args: string[] = []): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const child = spawn(process.execPath, ["--import", "tsx", path.join(scriptDirectory, script), ...args], {
      stdio: "inherit",
    });

    child.once("error", reject);
    child.once("exit", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`${script} exited with code ${code ?? "unknown"}.`));
      }
    });
  });
}

async function ensureVnfEcdisMilestones(): Promise<void> {
  try {
    await access(vnfMilestonesFile);
    return;
  } catch {
    await runScript("fetch-vnf-ecdis.ts");
  }
}

async function main(): Promise<void> {
  if (refreshSources) {
    const vnfArgs = refreshVnf ? ["--refresh-vnf"] : [];
    await runScript("build-locks-geojson.ts", vnfArgs);
    await runScript("build-waterways-geojson.ts");
    await runScript("build-facilities-geojson.ts", vnfArgs);
  }

  await ensureVnfEcdisMilestones();

  await runScript("build-locks-tiles.ts");
  await runScript("build-facilities-tiles.ts");
  await runScript("build-waterways-tiles.ts");
  await runScript("build-milestones-geojson.ts");
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown build error";
  console.error(message);
  process.exit(1);
});
