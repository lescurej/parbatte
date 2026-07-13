import { toI18nError } from "../i18n/translations";
import type { Locale } from "../i18n/translations";

export type PlaceType = "city" | "street" | "address" | "place";

export type PlaceSearchResult = {
  id: string;
  name: string;
  subtitle: string;
  coordinates: [number, number];
  placeType: PlaceType;
  score: number;
};

type BanProperties = {
  id: string;
  label: string;
  name: string;
  type: string;
  score: number;
  importance?: number;
  city?: string;
  postcode?: string;
  street?: string;
  housenumber?: string;
  context?: string;
};

type BanFeature = {
  type: "Feature";
  geometry: {
    type: "Point";
    coordinates: [number, number];
  };
  properties: BanProperties;
};

type BanResponse = {
  features: BanFeature[];
};

type PhotonProperties = {
  osm_type: string;
  osm_id: number;
  osm_key: string;
  osm_value: string;
  type: string;
  name?: string;
  street?: string;
  city?: string;
  postcode?: string;
  state?: string;
  country?: string;
  countrycode?: string;
};

type PhotonFeature = {
  type: "Feature";
  geometry: {
    type: "Point";
    coordinates: [number, number];
  };
  properties: PhotonProperties;
};

type PhotonResponse = {
  features: PhotonFeature[];
};

const BAN_SEARCH_URL = "https://api-adresse.data.gouv.fr/search/";
const PHOTON_SEARCH_URL = "https://photon.komoot.io/api/";
const FRANCE_BBOX = "-5.5,41.0,9.8,51.5";
const PLACE_RESULT_LIMIT = 8;

const CITY_TYPES = new Set(["municipality", "locality", "hamlet"]);
const PHOTON_CITY_VALUES = new Set(["city", "town", "village", "municipality", "hamlet"]);

function normalizeSearchText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

export function scorePlaceTextMatch(query: string, candidates: string[], baseScore: number): number {
  const normalizedQuery = normalizeSearchText(query);

  if (!normalizedQuery) {
    return baseScore;
  }

  for (const candidate of candidates) {
    const normalizedCandidate = normalizeSearchText(candidate);

    if (!normalizedCandidate) {
      continue;
    }

    if (normalizedCandidate === normalizedQuery) {
      return Math.max(baseScore, 95);
    }

    if (normalizedCandidate.startsWith(normalizedQuery)) {
      return Math.max(baseScore, 88);
    }

    if (normalizedCandidate.includes(normalizedQuery)) {
      return Math.max(baseScore, 78);
    }
  }

  const queryTokens = normalizedQuery.split(/\s+/).filter((token) => token.length >= 2);

  if (queryTokens.length === 0) {
    return baseScore;
  }

  for (const candidate of candidates) {
    const normalizedCandidate = normalizeSearchText(candidate);

    if (!normalizedCandidate) {
      continue;
    }

    const matchedTokens = queryTokens.filter((token) => normalizedCandidate.includes(token)).length;

    if (matchedTokens === queryTokens.length) {
      return Math.max(baseScore, 82);
    }

    if (matchedTokens >= Math.ceil(queryTokens.length * 0.75)) {
      return Math.max(baseScore, 74);
    }
  }

  return baseScore;
}

export function resolveBanPlaceType(type: string): PlaceType {
  if (type === "housenumber") {
    return "address";
  }

  if (type === "street") {
    return "street";
  }

  if (CITY_TYPES.has(type)) {
    return "city";
  }

  return "address";
}

export function resolvePhotonPlaceType(properties: PhotonProperties): PlaceType {
  if (properties.osm_key === "place" && PHOTON_CITY_VALUES.has(properties.osm_value)) {
    return "city";
  }

  if (properties.osm_key === "highway" || properties.type === "street") {
    return "street";
  }

  if (
    properties.osm_key === "building" ||
    (properties.type === "house" && properties.osm_key === "building")
  ) {
    return "address";
  }

  return "place";
}

export function buildBanPlaceName(properties: BanProperties, placeType: PlaceType): string {
  if (placeType === "address" && properties.housenumber && properties.street) {
    return `${properties.housenumber} ${properties.street}`;
  }

  if (placeType === "street") {
    return properties.street || properties.name;
  }

  if (placeType === "city") {
    return properties.city || properties.name;
  }

  return properties.name || properties.label;
}

export function buildBanPlaceSubtitle(properties: BanProperties, placeType: PlaceType): string {
  if (placeType === "city") {
    return properties.context || "";
  }

  const parts: string[] = [];

  if (properties.city) {
    parts.push(properties.city);
  }

  if (properties.postcode) {
    parts.push(properties.postcode);
  }

  if (parts.length > 0) {
    return parts.join(", ");
  }

  return properties.context || "";
}

export function buildPhotonPlaceName(properties: PhotonProperties): string {
  return properties.name || properties.street || "";
}

export function buildPhotonPlaceSubtitle(properties: PhotonProperties): string {
  const parts: string[] = [];

  if (properties.street && properties.street !== properties.name) {
    parts.push(properties.street);
  }

  if (properties.city) {
    parts.push(properties.city);
  }

  if (properties.postcode) {
    parts.push(properties.postcode);
  }

  return parts.join(", ");
}

export function scoreBanPlaceResult(query: string, properties: BanProperties, placeType: PlaceType): number {
  const name = buildBanPlaceName(properties, placeType);
  const baseScore = Math.round(properties.score * 80);

  return scorePlaceTextMatch(query, [name, properties.label, properties.street || ""], baseScore);
}

export function scorePhotonPlaceResult(
  query: string,
  properties: PhotonProperties,
  rank: number,
): number {
  const name = buildPhotonPlaceName(properties);
  const baseScore = Math.max(42, 68 - rank * 4);

  return scorePlaceTextMatch(
    query,
    [name, properties.street || "", properties.city || ""],
    baseScore,
  );
}

export function mapBanFeature(query: string, feature: BanFeature): PlaceSearchResult | null {
  const [longitude, latitude] = feature.geometry.coordinates;

  if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) {
    return null;
  }

  const placeType = resolveBanPlaceType(feature.properties.type);
  const name = buildBanPlaceName(feature.properties, placeType);

  if (!name) {
    return null;
  }

  return {
    id: `ban-${feature.properties.id}`,
    name,
    subtitle: buildBanPlaceSubtitle(feature.properties, placeType),
    coordinates: [longitude, latitude],
    placeType,
    score: scoreBanPlaceResult(query, feature.properties, placeType),
  };
}

export function mapPhotonFeature(
  query: string,
  feature: PhotonFeature,
  rank: number,
): PlaceSearchResult | null {
  const [longitude, latitude] = feature.geometry.coordinates;

  if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) {
    return null;
  }

  if (feature.properties.countrycode && feature.properties.countrycode !== "FR") {
    return null;
  }

  const name = buildPhotonPlaceName(feature.properties);

  if (!name) {
    return null;
  }

  return {
    id: `photon-${feature.properties.osm_type}-${feature.properties.osm_id}`,
    name,
    subtitle: buildPhotonPlaceSubtitle(feature.properties),
    coordinates: [longitude, latitude],
    placeType: resolvePhotonPlaceType(feature.properties),
    score: scorePhotonPlaceResult(query, feature.properties, rank),
  };
}

export function mergePlaceResults(results: PlaceSearchResult[]): PlaceSearchResult[] {
  const merged: PlaceSearchResult[] = [];

  for (const result of results) {
    const duplicate = merged.find((existing) => {
      const sameName = normalizeSearchText(existing.name) === normalizeSearchText(result.name);
      const closeLongitude = Math.abs(existing.coordinates[0] - result.coordinates[0]) < 0.01;
      const closeLatitude = Math.abs(existing.coordinates[1] - result.coordinates[1]) < 0.01;

      return sameName && closeLongitude && closeLatitude;
    });

    if (!duplicate || result.score > duplicate.score) {
      if (duplicate) {
        const index = merged.indexOf(duplicate);
        merged[index] = result;
        continue;
      }

      merged.push(result);
    }
  }

  return merged.sort((left, right) => right.score - left.score).slice(0, PLACE_RESULT_LIMIT);
}

async function fetchBanPlaces(query: string, signal?: AbortSignal): Promise<PlaceSearchResult[]> {
  const params = new URLSearchParams({
    q: query,
    limit: String(PLACE_RESULT_LIMIT),
  });

  const response = await fetch(`${BAN_SEARCH_URL}?${params}`, {
    signal,
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(toI18nError("search.geocodeFailed"));
  }

  const payload = (await response.json()) as BanResponse;

  return payload.features
    .map((feature) => mapBanFeature(query, feature))
    .filter((result): result is PlaceSearchResult => result !== null);
}

async function fetchPhotonPlaces(query: string, signal?: AbortSignal): Promise<PlaceSearchResult[]> {
  const params = new URLSearchParams({
    q: query,
    limit: String(PLACE_RESULT_LIMIT),
    lang: "fr",
    bbox: FRANCE_BBOX,
  });

  const response = await fetch(`${PHOTON_SEARCH_URL}?${params}`, {
    signal,
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(toI18nError("search.geocodeFailed"));
  }

  const payload = (await response.json()) as PhotonResponse;

  return payload.features
    .map((feature, index) => mapPhotonFeature(query, feature, index))
    .filter((result): result is PlaceSearchResult => result !== null);
}

export async function searchPlaces(
  query: string,
  _locale: Locale,
  signal?: AbortSignal,
): Promise<PlaceSearchResult[]> {
  const trimmed = query.trim();

  if (trimmed.length < 2) {
    return [];
  }

  const [banResults, photonResults] = await Promise.allSettled([
    fetchBanPlaces(trimmed, signal),
    fetchPhotonPlaces(trimmed, signal),
  ]);

  const places: PlaceSearchResult[] = [];

  if (banResults.status === "fulfilled") {
    places.push(...banResults.value);
  }

  if (photonResults.status === "fulfilled") {
    places.push(...photonResults.value);
  }

  if (places.length === 0) {
    if (banResults.status === "rejected" && photonResults.status === "rejected") {
      throw banResults.reason;
    }

    return [];
  }

  return mergePlaceResults(places);
}
