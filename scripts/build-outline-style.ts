import { writeJsonFile } from "./lib/core/writeJsonFile";

const LIBERTY_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
const OUTPUT_PATH = "public/styles/parbatte-outline.json";

type StyleLayer = {
  id: string;
  type: string;
  layout?: Record<string, unknown>;
  paint?: Record<string, unknown>;
};

type MapStyle = {
  version: number;
  name?: string;
  sources: Record<string, unknown>;
  sprite?: string;
  glyphs?: string;
  layers: StyleLayer[];
};

const REMOVED_LAYER_TYPES = new Set(["fill", "fill-extrusion", "raster"]);

function hasTextField(layer: StyleLayer): boolean {
  return Boolean(layer.layout?.["text-field"]);
}

function shouldKeepLayer(layer: StyleLayer): boolean {
  if (REMOVED_LAYER_TYPES.has(layer.type)) {
    return false;
  }

  if (layer.type === "background") {
    return true;
  }

  if (layer.type === "line") {
    return true;
  }

  if (layer.type === "symbol") {
    return hasTextField(layer);
  }

  return false;
}

function stripSymbolIcons(layer: StyleLayer): StyleLayer {
  if (layer.type !== "symbol" || !layer.layout) {
    return layer;
  }

  const layout = { ...layer.layout };
  delete layout["icon-image"];
  delete layout["icon-size"];
  delete layout["icon-rotate"];
  delete layout["icon-offset"];
  delete layout["icon-allow-overlap"];
  delete layout["icon-optional"];
  delete layout["icon-rotation-alignment"];
  delete layout["icon-padding"];

  return {
    ...layer,
    layout,
  };
}

function transformLayer(layer: StyleLayer): StyleLayer {
  if (layer.type === "background") {
    return {
      ...layer,
      paint: {
        "background-color": "rgba(0, 0, 0, 0)",
      },
    };
  }

  return stripSymbolIcons(layer);
}

async function buildOutlineStyle(): Promise<void> {
  const response = await fetch(LIBERTY_STYLE_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch Liberty style (${response.status}).`);
  }

  const libertyStyle = (await response.json()) as MapStyle;
  const layers = libertyStyle.layers.filter(shouldKeepLayer).map(transformLayer);

  const outlineStyle: MapStyle = {
    version: libertyStyle.version,
    name: "Parbatte Outline",
    sources: libertyStyle.sources,
    sprite: libertyStyle.sprite,
    glyphs: libertyStyle.glyphs,
    layers,
  };

  await writeJsonFile(OUTPUT_PATH, outlineStyle);

  console.log(`Wrote ${OUTPUT_PATH} (${layers.length} layers).`);
}

void buildOutlineStyle();
