import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { writeJsonFile } from "./writeJsonFile";

const temporaryDirectories: string[] = [];

afterEach(async () => {
  await Promise.all(
    temporaryDirectories.splice(0).map((directory) =>
      rm(directory, { recursive: true, force: true }),
    ),
  );
});

describe("atomic JSON writer", () => {
  it("writes valid JSON without leaving temporary files", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "parbatte-json-"));
    temporaryDirectories.push(directory);
    const filePath = path.join(directory, "data.json");

    await writeJsonFile(filePath, { value: 42 });

    expect(JSON.parse(await readFile(filePath, "utf8"))).toEqual({ value: 42 });
    expect(await readdir(directory)).toEqual(["data.json"]);
  });

  it("rejects invalid feature collections before writing", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "parbatte-json-"));
    temporaryDirectories.push(directory);
    const filePath = path.join(directory, "data.geojson");

    await expect(
      writeJsonFile(filePath, { type: "FeatureCollection", features: null }),
    ).rejects.toThrow("features array");
    await expect(readdir(directory)).resolves.toEqual([]);
  });
});
