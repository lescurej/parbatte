function parseHexColor(color: string): [number, number, number] {
  const normalized = color.replace("#", "");
  const value = Number.parseInt(normalized, 16);

  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function formatHexColor(red: number, green: number, blue: number): string {
  const toHex = (channel: number) => Math.round(channel).toString(16).padStart(2, "0");

  return `#${toHex(red)}${toHex(green)}${toHex(blue)}`;
}

function mixHexColors(from: string, to: string, amount: number): string {
  const [fromRed, fromGreen, fromBlue] = parseHexColor(from);
  const [toRed, toGreen, toBlue] = parseHexColor(to);
  const ratio = Math.min(1, Math.max(0, amount));

  return formatHexColor(
    fromRed + (toRed - fromRed) * ratio,
    fromGreen + (toGreen - fromGreen) * ratio,
    fromBlue + (toBlue - fromBlue) * ratio,
  );
}

const VECTOR_WATERWAY_COLOR = "#0D7EA8";
const SATELLITE_WATERWAY_COLOR = "#5EEAD4";
const VECTOR_WATERWAY_LABEL_COLOR = "#0B5F7D";
const SATELLITE_WATERWAY_LABEL_COLOR = "#CCFBF1";

export function getWaterwayLineColor(satelliteOpacity: number): string {
  return mixHexColors(VECTOR_WATERWAY_COLOR, SATELLITE_WATERWAY_COLOR, satelliteOpacity);
}

export function getWaterwayLineOpacity(waterwaysOpacity: number): number {
  return Math.min(1, Math.max(0, waterwaysOpacity));
}

export function getWaterwayLabelColor(satelliteOpacity: number): string {
  return mixHexColors(VECTOR_WATERWAY_LABEL_COLOR, SATELLITE_WATERWAY_LABEL_COLOR, satelliteOpacity);
}

export function getWaterwayLabelOpacity(waterwaysOpacity: number): number {
  return Math.min(1, Math.max(0, waterwaysOpacity));
}
