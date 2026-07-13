import type { LockProperties } from "../types/lock";
import { translate, type Locale } from "../i18n/translations";
import { getLockDisplayName } from "./lockDisplayName";
import { escapeHtml } from "./escapeHtml";
import { formatLockSources } from "./normalizeLocks";
import { getOperationalStatusLabel } from "./operationalStatus";

function buildContactLine(label: string, value: string): string {
  return `<div class="lock-popup-row"><span>${label}</span><strong>${escapeHtml(value)}</strong></div>`;
}

function getDataQualityLabel(locale: Locale, dataQuality: LockProperties["dataQuality"]): string {
  return translate(locale, `dataQuality.${dataQuality}`);
}

export function getLockPopupHtml(properties: LockProperties, locale: Locale): string {
  const name = escapeHtml(getLockDisplayName(locale, properties.name));
  const waterwayLabel =
    properties.waterway && properties.waterway !== "lock_gate" ? properties.waterway : undefined;
  const waterwayLine = waterwayLabel
    ? `<div class="lock-popup-waterway">${escapeHtml(waterwayLabel)}</div>`
    : "";
  const contactLines = [
    properties.vhfChannel
      ? buildContactLine(
          translate(locale, "lock.vhf"),
          translate(locale, "lock.vhfChannel", { channel: properties.vhfChannel }),
        )
      : "",
    properties.phone ? buildContactLine(translate(locale, "lock.phone"), properties.phone) : "",
    properties.pccName ? buildContactLine(translate(locale, "lock.pcc"), properties.pccName) : "",
  ].join("");
  const statusLine = properties.operationalStatus && properties.operationalStatus !== "active"
    ? `<div class="lock-popup-status lock-popup-status-${properties.operationalStatus}">${escapeHtml(getOperationalStatusLabel(properties.operationalStatus, locale))}</div>`
    : "";
  const metaLine = `<div class="lock-popup-meta">${escapeHtml(formatLockSources(properties.source))} · ${escapeHtml(getDataQualityLabel(locale, properties.dataQuality))}</div>`;

  return `<strong class="lock-popup-title">${name}</strong>${statusLine}${waterwayLine}${contactLines ? `<div class="lock-popup-contacts">${contactLines}</div>` : ""}${metaLine}`;
}
