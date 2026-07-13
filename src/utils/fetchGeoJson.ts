import { toI18nError, type TranslationKey } from "../i18n/translations";

type FetchGeoJsonOptions = {
  signal?: AbortSignal;
  statusFailedKey: TranslationKey;
  loadFailedKey: TranslationKey;
};

export async function fetchGeoJson<T>(
  url: string,
  { signal, statusFailedKey, loadFailedKey }: FetchGeoJsonOptions,
): Promise<T> {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(toI18nError(statusFailedKey, { status: response.status }));
  }

  const text = await response.text();

  if (text.trimStart().startsWith("<")) {
    throw new Error(toI18nError(loadFailedKey));
  }

  return JSON.parse(text) as T;
}
