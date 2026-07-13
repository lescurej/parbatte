import { afterEach, describe, expect, it, vi } from "vitest";
import { BOAT_PHOTO_MAX_BYTES, compressBoatPhoto } from "./boatPhoto";

const imageFile = {
  type: "image/png",
  size: BOAT_PHOTO_MAX_BYTES + 1,
} as File;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("boat photo processing", () => {
  it("terminates when the minimum image size is still too large", async () => {
    const toDataURL = vi.fn(() => `data:image/jpeg;base64,${"A".repeat(100_000)}`);
    const canvas = {
      width: 0,
      height: 0,
      getContext: () => ({ drawImage: vi.fn() }),
      toDataURL,
    };

    vi.stubGlobal("document", { createElement: () => canvas });
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn(async () => ({ width: 2400, height: 1800, close: vi.fn() })),
    );

    await expect(compressBoatPhoto(imageFile)).rejects.toThrow("processingFailed");
    expect(toDataURL.mock.calls.length).toBeGreaterThan(0);
    expect(toDataURL.mock.calls.length).toBeLessThan(200);
  });

  it("preserves the source error", async () => {
    const sourceError = new Error("decode failed");
    vi.stubGlobal("createImageBitmap", vi.fn(async () => Promise.reject(sourceError)));

    await expect(compressBoatPhoto(imageFile)).rejects.toMatchObject({
      message: "processingFailed",
      cause: sourceError,
    });
  });
});
