import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_MAP_VIEW,
  loadMapViewState,
  normalizeMapViewState,
  persistMapViewState,
} from "./mapViewState";

const storage = new Map<string, string>();

afterEach(() => {
  storage.clear();
  vi.unstubAllGlobals();
});

describe("mapViewState", () => {
  it("normalizes invalid values to defaults", () => {
    expect(
      normalizeMapViewState({
        lng: Number.NaN,
        lat: 999,
        zoom: 99,
      }),
    ).toEqual({
      lng: DEFAULT_MAP_VIEW.lng,
      lat: 85,
      zoom: 19,
    });
  });

  it("persists and reloads map view state", () => {
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value);
      },
      removeItem: (key: string) => {
        storage.delete(key);
      },
    });

    persistMapViewState({ lng: 4.83, lat: 45.76, zoom: 11.2 });
    expect(loadMapViewState()).toEqual({ lng: 4.83, lat: 45.76, zoom: 11.2 });
  });
});
