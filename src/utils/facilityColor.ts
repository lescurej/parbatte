import type { FacilityType } from "../types/facility";

const FACILITY_COLORS: Record<FacilityType, string> = {
  terminal: "#2563eb",
  berth: "#1d4ed8",
  marina: "#0ea5e9",
  mooring: "#14b8a6",
  seamark: "#eab308",
  halt: "#8b5cf6",
  bridge: "#64748b",
};

export function getFacilityColor(type: FacilityType): string {
  return FACILITY_COLORS[type];
}
