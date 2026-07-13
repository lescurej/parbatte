import { createContext } from "react";
import type { BoatSettings } from "../types/boat";

export type BoatSettingsContextValue = {
  settings: BoatSettings;
  updateSettings: (patch: Partial<BoatSettings>) => void;
};

export const BoatSettingsContext = createContext<BoatSettingsContextValue | null>(null);
