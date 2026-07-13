import type { FranceTile } from "../core/franceTiles";

const OVERPASS_URLS = [
  "https://overpass.openstreetmap.fr/api/interpreter",
  "https://overpass-api.de/api/interpreter",
] as const;

export const OVERPASS_REQUEST_DELAY_MS = 1500;

export type OverpassResponse<T = unknown> = {
  elements?: T[];
  remark?: string;
};

export function buildTileBbox(tile: FranceTile): string {
  return `${tile.south},${tile.west},${tile.north},${tile.east}`;
}

export async function queryOverpass<T>(tileId: string, query: string): Promise<OverpassResponse<T>> {
  let lastError: Error | null = null;

  for (const overpassUrl of OVERPASS_URLS) {
    try {
      const response = await fetch(overpassUrl, {
        method: "POST",
        body: `data=${encodeURIComponent(query)}`,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
          "User-Agent": "Parbatte/0.1 (river navigation app; contact: dev@parbatte.local)",
        },
      });

      if (!response.ok) {
        throw new Error(`Overpass failed for ${tileId} with status ${response.status}.`);
      }

      const payload = (await response.json()) as OverpassResponse<T>;

      if (payload.remark?.includes("error")) {
        throw new Error(`Overpass error for ${tileId}: ${payload.remark}`);
      }

      return payload;
    } catch (error: unknown) {
      lastError = error instanceof Error ? error : new Error("Unknown Overpass error");
    }
  }

  throw lastError ?? new Error(`Overpass failed for ${tileId}.`);
}

export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
