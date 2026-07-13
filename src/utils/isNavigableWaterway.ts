const NON_NAVIGABLE_USAGE = new Set([
  "irrigation",
  "agricultural",
  "headrace",
  "tailrace",
  "spillway",
  "transmission",
  "mill",
  "utility",
  "derivation",
  "fishpass",
  "fish_pass",
  "aquaculture",
  "detention",
  "penstock",
  "distribution",
  "industrial",
  "mill_race",
  "fish",
]);

function hasBaseExclusions(tags: Record<string, string>): boolean {
  if (tags.disused || tags.abandoned || tags.demolished) {
    return true;
  }

  if (tags.intermittent === "yes") {
    return true;
  }

  if (tags.usage && NON_NAVIGABLE_USAGE.has(tags.usage)) {
    return true;
  }

  if (tags.boat === "no" || tags.motorboat === "no") {
    return true;
  }

  return false;
}

function hasNavigabilityMarker(tags: Record<string, string>): boolean {
  if (tags.boat === "yes" || tags.boat === "permissive" || tags.boat === "designated") {
    return true;
  }

  if (tags.motorboat === "yes" || tags.ship === "yes") {
    return true;
  }

  if (tags.canoe === "yes" || tags.canoe === "permissive") {
    return true;
  }

  if (tags.CEMT) {
    return true;
  }

  if (tags.usage === "transit" || tags.usage === "transportation") {
    return true;
  }

  if (tags.lock === "yes") {
    return true;
  }

  if (tags.wikidata || tags.wikipedia) {
    return true;
  }

  if (tags.ref) {
    return true;
  }

  if (/vnf|voies navigables/i.test(tags.operator || "")) {
    return true;
  }

  return false;
}

function hasOfficialCanalName(tags: Record<string, string>): boolean {
  const name = tags.name?.trim();

  if (!name || !/^canal\b/i.test(name)) {
    return false;
  }

  return Boolean(tags["name:fr"] || tags.wikidata);
}

function isNavigableCanal(tags: Record<string, string>): boolean {
  if (tags.waterway !== "canal") {
    return false;
  }

  if (hasBaseExclusions(tags)) {
    return false;
  }

  if (!hasNavigabilityMarker(tags) && !hasOfficialCanalName(tags)) {
    return false;
  }

  return true;
}

function isNavigableRiver(tags: Record<string, string>): boolean {
  if (tags.waterway !== "river") {
    return false;
  }

  if (hasBaseExclusions(tags)) {
    return false;
  }

  if (hasNavigabilityMarker(tags)) {
    return true;
  }

  const name = tags.name?.trim();
  return Boolean(name && name.length >= 3);
}

export function isNavigableWaterway(tags: Record<string, string>): boolean {
  if (tags.waterway === "canal") {
    return isNavigableCanal(tags);
  }

  if (tags.waterway === "river") {
    return isNavigableRiver(tags);
  }

  return false;
}
