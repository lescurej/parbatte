import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_BOAT_SETTINGS, type BoatSettings } from "../types/boat";
import {
  BoatSettingsContext,
  type BoatSettingsContextValue,
} from "./boatSettingsContextValue";

const STORAGE_KEY = "parbatte-boat-settings";

function loadSettings(): BoatSettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return DEFAULT_BOAT_SETTINGS;
    }

    const parsed = JSON.parse(stored) as Partial<BoatSettings>;
    return { ...DEFAULT_BOAT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_BOAT_SETTINGS;
  }
}

function persistSettings(settings: BoatSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    return;
  }
}

export function BoatSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<BoatSettings>(loadSettings);

  useEffect(() => {
    const timeout = window.setTimeout(() => persistSettings(settings), 250);
    return () => window.clearTimeout(timeout);
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<BoatSettings>) => {
    setSettings((current) => ({ ...current, ...patch }));
  }, []);

  const value = useMemo<BoatSettingsContextValue>(
    () => ({ settings, updateSettings }),
    [settings, updateSettings],
  );

  return <BoatSettingsContext.Provider value={value}>{children}</BoatSettingsContext.Provider>;
}
