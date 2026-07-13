export const INLAND_DISMAR_OBJL = 17004;
export const INLAND_WTWPRF_OBJL = 17052;

export const INLAND_WTWDIS_ATTL = 17064;
export const INLAND_CATDIS_ATTL = 17001;
export const MARITIME_CATDIS_ATTL = 21;

export const INLAND_AXIS_CATDIS = new Set(["5", "6", "7", "8"]);

export function readS57ArrayBuffer(fileBytes: Buffer): ArrayBuffer {
  const arrayBuffer = new ArrayBuffer(fileBytes.byteLength);
  new Uint8Array(arrayBuffer).set(fileBytes);
  return arrayBuffer;
}

export function getInlandAttribute(
  properties: Record<string, unknown>,
  maritimeCode: number,
  inlandCode: number,
): string {
  const maritime = properties[`ATTL_${maritimeCode}`];
  const inland = properties[`ATTL_${inlandCode}`];

  return String(inland ?? maritime ?? "").trim();
}

export function getInlandWtwdis(properties: Record<string, unknown>): string {
  return (
    getInlandAttribute(properties, 0, INLAND_WTWDIS_ATTL) ||
    String(properties.wtwdis ?? properties.WTWDIS ?? properties.DISTANCE ?? properties.distance ?? "").trim()
  );
}

export function getInlandCatdis(properties: Record<string, unknown>): string {
  return (
    getInlandAttribute(properties, MARITIME_CATDIS_ATTL, INLAND_CATDIS_ATTL) ||
    String(properties.catdis ?? properties.CATDIS ?? properties.ATTL_17103 ?? "").trim()
  );
}

export function isInlandDistanceMarkObject(objl: number): boolean {
  return objl === INLAND_DISMAR_OBJL || objl === 132;
}
