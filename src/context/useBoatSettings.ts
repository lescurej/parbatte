import { useContext } from "react";
import {
  BoatSettingsContext,
  type BoatSettingsContextValue,
} from "./boatSettingsContextValue";

export function useBoatSettings(): BoatSettingsContextValue {
  const context = useContext(BoatSettingsContext);

  if (!context) {
    throw new Error("useBoatSettings must be used within BoatSettingsProvider.");
  }

  return context;
}
