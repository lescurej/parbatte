const NAVIGATION_BRIDGE_TYPES = new Set([
  "movable",
  "lift",
  "bascule",
  "swing",
  "drawbridge",
  "aqueduct",
]);

export function isNavigationBridge(tags: Record<string, string>): boolean {
  if (tags["seamark:type"] === "bridge") {
    return true;
  }

  if (tags.waterway || tags.canal) {
    return true;
  }

  if (tags.man_made === "bridge" && tags["seamark:type"]) {
    return true;
  }

  const bridgeType = tags.bridge;

  if (bridgeType === "viaduct") {
    return false;
  }

  if (bridgeType && NAVIGATION_BRIDGE_TYPES.has(bridgeType)) {
    return Boolean(tags.waterway || tags.canal || tags["seamark:type"]);
  }

  return false;
}

export function isRelevantBridgeFeature(category?: string, waterway?: string): boolean {
  if (category === "viaduct" && !waterway) {
    return false;
  }

  return true;
}
