import type { FacilityProperties, FacilityServices, FacilityType } from "../types/facility";

function parseServices(value: unknown): FacilityServices | undefined {
  if (!value || typeof value !== "object") {
    return undefined;
  }

  const services = value as FacilityServices;
  return {
    water: services.water,
    electricity: services.electricity,
    fuel: services.fuel,
    pumpOut: services.pumpOut,
    shower: services.shower,
    toilets: services.toilets,
  };
}

function normalizeFacilityType(value: unknown): FacilityType {
  if (
    value === "terminal" ||
    value === "berth" ||
    value === "marina" ||
    value === "mooring" ||
    value === "seamark" ||
    value === "halt" ||
    value === "bridge"
  ) {
    return value;
  }

  return "mooring";
}

export function normalizeFacilityProperties(properties: Record<string, unknown>): FacilityProperties {
  return {
    id: String(properties.id ?? ""),
    name: String(properties.name ?? "Facility"),
    facilityType: normalizeFacilityType(properties.facilityType),
    waterway: properties.waterway ? String(properties.waterway) : undefined,
    address: properties.address ? String(properties.address) : undefined,
    phone: properties.phone ? String(properties.phone) : undefined,
    vhfChannel: properties.vhfChannel ? String(properties.vhfChannel) : undefined,
    operator: properties.operator ? String(properties.operator) : undefined,
    category: properties.category ? String(properties.category) : undefined,
    status: properties.status ? String(properties.status) : undefined,
    berthLengthM: typeof properties.berthLengthM === "number" ? properties.berthLengthM : undefined,
    berthWidthM: typeof properties.berthWidthM === "number" ? properties.berthWidthM : undefined,
    maxLengthM: typeof properties.maxLengthM === "number" ? properties.maxLengthM : undefined,
    maxDraughtM: typeof properties.maxDraughtM === "number" ? properties.maxDraughtM : undefined,
    maxHeightM: typeof properties.maxHeightM === "number" ? properties.maxHeightM : undefined,
    services: parseServices(properties.services),
    seamarkType: properties.seamarkType ? String(properties.seamarkType) : undefined,
    mooringCategory: properties.mooringCategory ? String(properties.mooringCategory) : undefined,
    fee: properties.fee ? String(properties.fee) : undefined,
    maxStay: properties.maxStay ? String(properties.maxStay) : undefined,
    remark: properties.remark ? String(properties.remark) : undefined,
    source: String(properties.source ?? "unknown"),
    updatedAt: String(properties.updatedAt ?? ""),
  };
}
