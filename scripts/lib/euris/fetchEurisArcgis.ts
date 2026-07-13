import { FRANCE_ENVELOPE } from "./eurisGeometry";

type EurisArcgisResponse<TAttributes> = {
  features?: Array<{
    attributes: TAttributes;
    geometry?: Record<string, unknown>;
  }>;
  exceededTransferLimit?: boolean;
};

type FetchEurisArcgisOptions = {
  service: string;
  layer?: number;
  where?: string;
  pageSize?: number;
};

export async function fetchEurisArcgis<TAttributes extends { OBJECTID: number }>(
  options: FetchEurisArcgisOptions,
): Promise<Array<{ attributes: TAttributes; geometry?: Record<string, unknown> }>> {
  const layer = options.layer ?? 0;
  const where = options.where ?? "LOCODE LIKE 'FR%'";
  const pageSize = options.pageSize ?? 2000;
  const baseUrl = `https://www.eurisportal.eu/api/arcgis/rest/services/${options.service}/${layer}/query`;
  const features: Array<{ attributes: TAttributes; geometry?: Record<string, unknown> }> = [];
  let offset = 0;
  let hasMore = true;

  while (hasMore) {
    const params = new URLSearchParams({
      where,
      outFields: "*",
      returnGeometry: "true",
      resultOffset: String(offset),
      resultRecordCount: String(pageSize),
      geometry: JSON.stringify(FRANCE_ENVELOPE),
      geometryType: "esriGeometryEnvelope",
      inSR: "102100",
      spatialRel: "esriSpatialRelIntersects",
      f: "json",
    });

    const response = await fetch(`${baseUrl}?${params.toString()}`);

    if (!response.ok) {
      throw new Error(`EuRIS ${options.service} failed with status ${response.status}.`);
    }

    const payload = (await response.json()) as EurisArcgisResponse<TAttributes>;
    const pageFeatures = payload.features || [];

    features.push(...pageFeatures);
    hasMore = Boolean(payload.exceededTransferLimit);
    offset += pageSize;
    console.log(`Fetched ${pageFeatures.length} ${options.service} features (offset ${offset})`);
  }

  return features;
}
