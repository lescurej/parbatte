export type BoatSettings = {
  name: string;
  phone: string;
  photo: string | null;
  airDraft: number | null;
  waterDraft: number | null;
  weight: number | null;
  width: number | null;
  length: number | null;
};

export const DEFAULT_BOAT_SETTINGS: BoatSettings = {
  name: "",
  phone: "",
  photo: null,
  airDraft: null,
  waterDraft: null,
  weight: null,
  width: null,
  length: null,
};
