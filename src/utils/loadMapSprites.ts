import type { Map } from "maplibre-gl";
import { getFacilityColor } from "./facilityColor";

type SpriteImage = {
  width: number;
  height: number;
  data: Uint8ClampedArray;
};

const SPRITE_SIZE = 64;
const ICON_INSET = 9;
const STROKE_WIDTH = 3.2;
const HALO_EXTRA = 2.6;
const FILL_ALPHA = 0.32;

function withAlpha(color: string, alpha: number): string {
  const value = color.replace("#", "");
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);

  return `rgba(${red},${green},${blue},${alpha})`;
}

function createSpriteCanvas(draw: (context: CanvasRenderingContext2D, size: number) => void): SpriteImage {
  const canvas = document.createElement("canvas");
  canvas.width = SPRITE_SIZE;
  canvas.height = SPRITE_SIZE;
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Failed to create map sprite canvas.");
  }

  draw(context, SPRITE_SIZE);
  const imageData = context.getImageData(0, 0, SPRITE_SIZE, SPRITE_SIZE);

  return {
    width: SPRITE_SIZE,
    height: SPRITE_SIZE,
    data: imageData.data,
  };
}

function inset(): number {
  return ICON_INSET;
}

function inner(size: number): number {
  return size - ICON_INSET * 2;
}

function outlinePath(
  context: CanvasRenderingContext2D,
  color: string,
  trace: (context: CanvasRenderingContext2D) => void,
  fill = false,
): void {
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";

  trace(context);
  if (fill) {
    context.fillStyle = withAlpha(color, FILL_ALPHA);
    context.fill();
  }

  context.strokeStyle = "rgba(255,255,255,0.98)";
  context.lineWidth = STROKE_WIDTH + HALO_EXTRA;
  context.stroke();

  trace(context);
  context.strokeStyle = withAlpha(color, 1);
  context.lineWidth = STROKE_WIDTH;
  context.stroke();
  context.restore();
}

function outlineRect(
  context: CanvasRenderingContext2D,
  color: string,
  x: number,
  y: number,
  width: number,
  height: number,
): void {
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = "rgba(255,255,255,0.98)";
  context.lineWidth = STROKE_WIDTH + HALO_EXTRA;
  context.strokeRect(x, y, width, height);
  context.strokeStyle = withAlpha(color, 1);
  context.lineWidth = STROKE_WIDTH;
  context.strokeRect(x, y, width, height);
  context.restore();
}

const SPRITE_DRAWERS: Record<string, (context: CanvasRenderingContext2D, size: number) => void> = {
  "facility-lock": (context, size) => {
    const margin = inset();
    const innerSize = inner(size);
    const center = size * 0.5;

    outlinePath(context, "#f97316", (ctx) => {
      ctx.beginPath();
      ctx.moveTo(margin, margin + innerSize * 0.08);
      ctx.lineTo(size - margin, margin + innerSize * 0.08);
      ctx.lineTo(center, center);
      ctx.closePath();
    }, true);

    outlinePath(context, "#f97316", (ctx) => {
      ctx.beginPath();
      ctx.moveTo(margin, size - margin - innerSize * 0.08);
      ctx.lineTo(size - margin, size - margin - innerSize * 0.08);
      ctx.lineTo(center, center);
      ctx.closePath();
    }, true);
  },
  "facility-bridge": (context, size) => {
    const margin = inset();
    const innerSize = inner(size);
    const color = getFacilityColor("bridge");

    outlinePath(context, color, (ctx) => {
      ctx.beginPath();
      ctx.moveTo(margin, margin + innerSize * 0.42);
      ctx.lineTo(size - margin, margin + innerSize * 0.42);
    });

    for (const ratio of [0.18, 0.46, 0.74]) {
      const x = margin + innerSize * ratio;
      outlineRect(context, color, x, margin + innerSize * 0.42, innerSize * 0.1, innerSize * 0.28);
    }

    outlinePath(context, color, (ctx) => {
      ctx.beginPath();
      ctx.moveTo(margin, margin + innerSize * 0.42);
      ctx.quadraticCurveTo(size * 0.5, margin + innerSize * 0.12, size - margin, margin + innerSize * 0.42);
    });
  },
  "facility-mooring": (context, size) => {
    const center = size * 0.5;
    const innerSize = inner(size);
    const color = getFacilityColor("mooring");

    outlinePath(context, color, (ctx) => {
      ctx.beginPath();
      ctx.arc(center, center, innerSize * 0.28, 0, Math.PI * 2);
    });

    outlinePath(context, color, (ctx) => {
      ctx.beginPath();
      ctx.arc(center, center - innerSize * 0.14, innerSize * 0.05, 0, Math.PI * 2);
    });

    outlinePath(context, color, (ctx) => {
      ctx.beginPath();
      ctx.moveTo(center, center - innerSize * 0.08);
      ctx.lineTo(center, center + innerSize * 0.12);
    });

    outlinePath(context, color, (ctx) => {
      ctx.beginPath();
      ctx.moveTo(center - innerSize * 0.14, center + innerSize * 0.18);
      ctx.quadraticCurveTo(center, center + innerSize * 0.1, center + innerSize * 0.14, center + innerSize * 0.18);
    });
  },
  "facility-halt": (context, size) => {
    const margin = inset();
    const innerSize = inner(size);
    const center = size * 0.5;
    const color = getFacilityColor("halt");

    outlineRect(context, color, margin, margin + innerSize * 0.62, innerSize, innerSize * 0.08);
    outlineRect(context, color, margin + innerSize * 0.08, margin + innerSize * 0.5, innerSize * 0.08, innerSize * 0.12);
    outlineRect(context, color, size - margin - innerSize * 0.16, margin + innerSize * 0.5, innerSize * 0.08, innerSize * 0.12);

    outlinePath(context, color, (ctx) => {
      ctx.beginPath();
      ctx.arc(center, margin + innerSize * 0.28, innerSize * 0.06, 0, Math.PI * 2);
    });

    outlinePath(context, color, (ctx) => {
      ctx.beginPath();
      ctx.moveTo(center, margin + innerSize * 0.34);
      ctx.lineTo(center, margin + innerSize * 0.54);
    });

    outlinePath(context, color, (ctx) => {
      ctx.beginPath();
      ctx.moveTo(center - innerSize * 0.12, margin + innerSize * 0.44);
      ctx.lineTo(center + innerSize * 0.12, margin + innerSize * 0.44);
    });
  },
  "facility-terminal": (context, size) => {
    const margin = inset();
    const innerSize = inner(size);
    const color = getFacilityColor("terminal");

    outlineRect(context, color, margin, margin + innerSize * 0.28, innerSize * 0.16, innerSize * 0.42);
    outlineRect(context, color, size - margin - innerSize * 0.2, margin + innerSize * 0.22, innerSize * 0.16, innerSize * 0.48);
    outlineRect(context, color, margin + innerSize * 0.24, margin + innerSize * 0.4, innerSize * 0.34, innerSize * 0.06);
    outlineRect(context, color, margin + innerSize * 0.24, margin + innerSize * 0.52, innerSize * 0.26, innerSize * 0.06);

    outlinePath(context, color, (ctx) => {
      ctx.beginPath();
      ctx.moveTo(margin + innerSize * 0.58, margin + innerSize * 0.22);
      ctx.lineTo(size - margin, margin + innerSize * 0.08);
      ctx.lineTo(size - margin, margin + innerSize * 0.22);
      ctx.closePath();
    });
  },
  "facility-marina": (context, size) => {
    const margin = inset();
    const innerSize = inner(size);
    const center = size * 0.5;
    const color = getFacilityColor("marina");

    outlinePath(context, color, (ctx) => {
      ctx.beginPath();
      ctx.moveTo(center, margin + innerSize * 0.08);
      ctx.lineTo(size - margin, margin + innerSize * 0.5);
      ctx.lineTo(center, margin + innerSize * 0.62);
      ctx.lineTo(margin, margin + innerSize * 0.5);
      ctx.closePath();
    }, true);

    outlineRect(context, color, center - innerSize * 0.04, margin + innerSize * 0.62, innerSize * 0.08, innerSize * 0.16);
  },
  "facility-seamark": (context, size) => {
    const margin = inset();
    const innerSize = inner(size);
    const center = size * 0.5;
    const color = getFacilityColor("seamark");

    outlinePath(context, color, (ctx) => {
      ctx.beginPath();
      ctx.moveTo(center, margin + innerSize * 0.06);
      ctx.lineTo(size - margin, margin + innerSize * 0.5);
      ctx.lineTo(center, margin + innerSize * 0.42);
      ctx.lineTo(margin, margin + innerSize * 0.5);
      ctx.closePath();
    }, true);

    outlineRect(context, color, center - innerSize * 0.04, margin + innerSize * 0.42, innerSize * 0.08, innerSize * 0.2);
  },
};

export function loadMapSprites(map: Map): void {
  for (const [id, draw] of Object.entries(SPRITE_DRAWERS)) {
    const sprite = createSpriteCanvas(draw);

    if (map.hasImage(id)) {
      map.updateImage(id, sprite);
      continue;
    }

    map.addImage(id, sprite);
  }
}
