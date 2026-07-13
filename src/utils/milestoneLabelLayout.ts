import type { Map } from "maplibre-gl";

export type MilestoneTextAnchor = "center";

export type MilestoneLabelLayout = {
  textAnchor: MilestoneTextAnchor;
  textOffset: [number, number];
};

const TEXT_SIZE = 11;
const TEXT_HALF_WIDTH_EMS = 2.2;
const WATERWAY_CLEARANCE_EMS = 0.5;

function getWaterwayHalfWidthEms(zoom: number): number {
  const lineWidth =
    zoom <= 4
      ? 2
      : zoom <= 6
        ? 3
        : zoom <= 9
          ? 4.5
          : zoom <= 12
            ? 6
            : zoom <= 16
              ? 6 + ((zoom - 12) * 3) / 4
              : 9;

  return lineWidth / 2 / TEXT_SIZE;
}

function getLabelOffsetEms(zoom: number): number {
  return TEXT_HALF_WIDTH_EMS + getWaterwayHalfWidthEms(zoom) + WATERWAY_CLEARANCE_EMS;
}

export function getMilestoneLabelLayout(
  map: Map,
  anchorLon: number,
  anchorLat: number,
  labelLon: number,
  labelLat: number,
): MilestoneLabelLayout {
  const anchorScreen = map.project([anchorLon, anchorLat]);
  const labelScreen = map.project([labelLon, labelLat]);
  const awayDx = labelScreen.x - anchorScreen.x;
  const awayDy = labelScreen.y - anchorScreen.y;
  const length = Math.hypot(awayDx, awayDy);

  if (length < 1) {
    return getFallbackMilestoneLabelLayout(map.getZoom());
  }

  const offsetEms = getLabelOffsetEms(map.getZoom());
  const offsetX = (awayDx / length) * offsetEms;
  const offsetY = (awayDy / length) * offsetEms;

  return {
    textAnchor: "center",
    textOffset: [offsetX, offsetY],
  };
}

export function getFallbackMilestoneLabelLayout(zoom: number): MilestoneLabelLayout {
  const offsetEms = getLabelOffsetEms(zoom);

  return {
    textAnchor: "center",
    textOffset: [0, -offsetEms],
  };
}
