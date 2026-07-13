export const BOAT_PHOTO_MAX_BYTES = 50 * 1024;
const BOAT_PHOTO_MAX_DIMENSION = 480;
const BOAT_PHOTO_MIN_DIMENSION = 64;

function getDataUrlBytes(dataUrl: string): number {
  const base64 = dataUrl.split(",")[1] ?? "";
  return Math.ceil((base64.length * 3) / 4);
}

async function loadResizedBitmap(file: File, maxDimension: number): Promise<ImageBitmap> {
  const source = await createImageBitmap(file);
  const { width, height } = source;

  if (Math.max(width, height) <= maxDimension) {
    return source;
  }

  source.close();
  const scale = maxDimension / Math.max(width, height);

  return createImageBitmap(file, {
    resizeWidth: Math.max(1, Math.round(width * scale)),
    resizeHeight: Math.max(1, Math.round(height * scale)),
    resizeQuality: "medium",
  });
}

export async function compressBoatPhoto(file: File): Promise<string> {
  if (file.type && !file.type.startsWith("image/")) {
    throw new Error("invalid");
  }

  let bitmap: ImageBitmap | null = null;

  try {
    for (
      let maxDimension = BOAT_PHOTO_MAX_DIMENSION;
      maxDimension >= BOAT_PHOTO_MIN_DIMENSION;
      maxDimension = Math.max(BOAT_PHOTO_MIN_DIMENSION, Math.round(maxDimension * 0.75))
    ) {
      bitmap?.close();
      bitmap = await loadResizedBitmap(file, maxDimension);

      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("processingFailed");
      }

      context.drawImage(bitmap, 0, 0);

      for (let quality = 0.85; quality >= 0.1; quality -= 0.05) {
        const dataUrl = canvas.toDataURL("image/jpeg", quality);

        if (getDataUrlBytes(dataUrl) <= BOAT_PHOTO_MAX_BYTES) {
          return dataUrl;
        }
      }

      if (maxDimension === BOAT_PHOTO_MIN_DIMENSION) {
        break;
      }
    }

    throw new Error("processingFailed");
  } catch (error) {
    if (error instanceof Error && error.message === "invalid") {
      throw error;
    }

    throw new Error("processingFailed", { cause: error });
  } finally {
    bitmap?.close();
  }
}
