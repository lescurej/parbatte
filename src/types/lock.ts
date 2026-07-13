import type { Feature, FeatureCollection, Point } from "geojson";

export type LockDataQuality = "verified" | "auto" | "inferred";

type LockStatus = "open" | "closed" | "maintenance" | "unknown";

export type LockOperationalStatus =
  | "active"
  | "disused"
  | "abandoned"
  | "historic"
  | "foreign"
  | "unverified"
  | "unknown";

export type LockProperties = {
  id: string;
  name: string;
  waterway?: string;
  chamberLength?: number;
  chamberWidth?: number;
  maxBeam?: number;
  maxHeight?: number;
  maxDraught?: number;
  vhfChannel?: string;
  phone?: string;
  pccName?: string;
  openingHours?: string;
  holidaysClosed?: string[];
  status?: LockStatus;
  statusMessage?: string;
  statusUpdatedAt?: string;
  operationalStatus?: LockOperationalStatus;
  operationalStatusReason?: string;
  source: string;
  dataQuality: LockDataQuality;
  updatedAt: string;
};

export type LockFeature = Feature<Point, LockProperties>;

export type LockFeatureCollection = FeatureCollection<Point, LockProperties>;
