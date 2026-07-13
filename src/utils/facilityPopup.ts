import type { FacilityProperties, FacilityType } from "../types/facility";
import { translate, type Locale } from "../i18n/translations";
import { getBridgeCategoryLabel, getFacilityDisplayName } from "./facilityDisplayName";
import { escapeHtml } from "./escapeHtml";

function buildRow(label: string, value: string): string {
  return `<div class="facility-popup-row"><span>${label}</span><strong>${escapeHtml(value)}</strong></div>`;
}

function getFacilityTypeLabel(type: FacilityType, locale: Locale): string {
  return translate(locale, `facility.type.${type}`);
}

function getServiceLabels(
  services: FacilityProperties["services"],
  locale: Locale,
): string[] {
  if (!services) {
    return [];
  }

  const labels: string[] = [];

  if (services.water) {
    labels.push(translate(locale, "facility.service.water"));
  }

  if (services.electricity) {
    labels.push(translate(locale, "facility.service.electricity"));
  }

  if (services.fuel) {
    labels.push(translate(locale, "facility.service.fuel"));
  }

  if (services.pumpOut) {
    labels.push(translate(locale, "facility.service.pumpOut"));
  }

  if (services.shower) {
    labels.push(translate(locale, "facility.service.shower"));
  }

  if (services.toilets) {
    labels.push(translate(locale, "facility.service.toilets"));
  }

  return labels;
}

export function getFacilityPopupHtml(properties: FacilityProperties, locale: Locale): string {
  const name = escapeHtml(getFacilityDisplayName(locale, properties.name, properties.facilityType));
  const typeLine = `<div class="facility-popup-type">${escapeHtml(getFacilityTypeLabel(properties.facilityType, locale))}</div>`;
  const waterwayLine = properties.waterway
    ? `<div class="facility-popup-waterway">${escapeHtml(properties.waterway)}</div>`
    : "";
  const serviceLabels = getServiceLabels(properties.services, locale);
  const serviceLine =
    serviceLabels.length > 0
      ? buildRow(translate(locale, "facility.services"), serviceLabels.join(", "))
      : "";
  const detailLines = [
    properties.maxHeightM
      ? buildRow(translate(locale, "facility.maxHeight"), String(properties.maxHeightM))
      : "",
    properties.category && properties.facilityType === "bridge"
      ? buildRow(translate(locale, "facility.type.bridge"), getBridgeCategoryLabel(locale, properties.category))
      : "",
    properties.address ? buildRow(translate(locale, "facility.address"), properties.address) : "",
    properties.phone ? buildRow(translate(locale, "facility.phone"), properties.phone) : "",
    properties.website
      ? buildRow(
          translate(locale, "facility.website"),
          `<a href="${escapeHtml(properties.website)}" target="_blank" rel="noopener noreferrer">${escapeHtml(properties.website)}</a>`,
        )
      : "",
    properties.vhfChannel
      ? buildRow(
          translate(locale, "facility.vhf"),
          translate(locale, "lock.vhfChannel", { channel: properties.vhfChannel }),
        )
      : "",
    properties.operator ? buildRow(translate(locale, "facility.operator"), properties.operator) : "",
    properties.fee ? buildRow(translate(locale, "facility.fee"), properties.fee) : "",
    serviceLine,
  ].join("");
  const metaLine = `<div class="facility-popup-meta">${escapeHtml(properties.source)}</div>`;

  return `<strong class="facility-popup-title">${name}</strong>${typeLine}${waterwayLine}${detailLines ? `<div class="facility-popup-details">${detailLines}</div>` : ""}${metaLine}`;
}
