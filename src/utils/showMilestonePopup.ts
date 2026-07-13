import type { Popup, Map } from "maplibre-gl";
import { translate, type Locale } from "../i18n/translations";
import type { MilestoneProperties } from "../types/milestone";
import { escapeHtml } from "./escapeHtml";
import { showMapPopup } from "./showMapPopup";

function getSourceLabel(locale: Locale, source: MilestoneProperties["source"]): string {
  return translate(locale, `milestone.source.${source}`);
}

function getMilestonePopupHtml(
  properties: MilestoneProperties,
  locale: Locale,
): string {
  const title =
    properties.source === "computed"
      ? escapeHtml(properties.label)
      : `PK ${escapeHtml(properties.label)}`;
  const lines = [
    `<strong>${title}</strong>`,
    properties.waterway ? `<div>${escapeHtml(properties.waterway)}</div>` : "",
    `<div>${escapeHtml(getSourceLabel(locale, properties.source))}</div>`,
    properties.source === "computed"
      ? `<div>${escapeHtml(translate(locale, "milestone.source.computed.hint"))}</div>`
      : "",
  ].filter(Boolean);

  return lines.join("");
}

export function showMilestonePopup(
  map: Map,
  properties: MilestoneProperties,
  coordinates: [number, number],
  locale: Locale,
  existingPopup: Popup | null = null,
): Popup {
  return showMapPopup(
    map,
    getMilestonePopupHtml(properties, locale),
    coordinates,
    existingPopup,
    { maxWidth: "240px" },
  );
}
