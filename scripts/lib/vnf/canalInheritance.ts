import type { LockDataQuality, LockFeature, LockFeatureCollection } from "../../../src/types/lock";
import type { VnfLockContact } from "./parseVnfContacts";

const GENERIC_PHONE_DIGITS = new Set(["0800863000", "0800519665"]);

type CanalDefaults = {
  vhfChannel?: string;
  phone?: string;
  pccName?: string;
};

function normalizeWaterway(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function phoneDigits(value?: string): string | undefined {
  if (!value) {
    return undefined;
  }

  const digits = value.replace(/\D/g, "");
  return digits.length > 0 ? digits : undefined;
}

function isGenericPhone(phone?: string): boolean {
  const digits = phoneDigits(phone);
  return Boolean(digits && GENERIC_PHONE_DIGITS.has(digits));
}

function pickBestValue(values: string[]): string | undefined {
  if (values.length === 0) {
    return undefined;
  }

  const counts = new Map<string, number>();

  for (const value of values) {
    counts.set(value, (counts.get(value) || 0) + 1);
  }

  return [...counts.entries()].sort((left, right) => right[1] - left[1])[0][0];
}

function buildCanalDefaults(contacts: VnfLockContact[]): Map<string, CanalDefaults> {
  const vhfByWaterway = new Map<string, string[]>();
  const phoneByWaterway = new Map<string, string[]>();
  const pccByWaterway = new Map<string, string[]>();

  for (const contact of contacts) {
    if (!contact.waterwayHint) {
      continue;
    }

    const key = normalizeWaterway(contact.waterwayHint);

    if (contact.vhfChannel) {
      const values = vhfByWaterway.get(key) || [];
      values.push(contact.vhfChannel);
      vhfByWaterway.set(key, values);
    }

    if (contact.phone && !isGenericPhone(contact.phone)) {
      const values = phoneByWaterway.get(key) || [];
      values.push(contact.phone);
      phoneByWaterway.set(key, values);
    }

    if (contact.pccName || contact.routeName) {
      const values = pccByWaterway.get(key) || [];
      values.push(contact.pccName || contact.routeName || "");
      pccByWaterway.set(key, values);
    }
  }

  const defaults = new Map<string, CanalDefaults>();

  for (const key of new Set([...vhfByWaterway.keys(), ...phoneByWaterway.keys(), ...pccByWaterway.keys()])) {
    defaults.set(key, {
      vhfChannel: pickBestValue(vhfByWaterway.get(key) || []),
      phone: pickBestValue(phoneByWaterway.get(key) || []),
      pccName: pickBestValue(pccByWaterway.get(key) || []),
    });
  }

  return defaults;
}

function mergeSources(current: unknown, incoming: string): string {
  const currentValues = Array.isArray(current)
    ? current.map(String)
    : typeof current === "string"
      ? current.split(",")
      : [];
  const sources = new Set([...currentValues, ...incoming.split(",")].filter(Boolean));
  return Array.from(sources).join(",");
}

export function applyCanalInheritance(
  collection: LockFeatureCollection,
  contacts: VnfLockContact[],
): LockFeatureCollection {
  const defaults = buildCanalDefaults(contacts);

  const features = collection.features.map((feature): LockFeature => {
    const waterwayKey = feature.properties.waterway
      ? normalizeWaterway(feature.properties.waterway)
      : undefined;
    const canalDefaults = waterwayKey ? defaults.get(waterwayKey) : undefined;

    if (!canalDefaults) {
      return feature;
    }

    const inheritedVhf = feature.properties.vhfChannel ?? canalDefaults.vhfChannel;
    const inheritedPhone =
      feature.properties.phone && !isGenericPhone(feature.properties.phone)
        ? feature.properties.phone
        : feature.properties.phone ?? canalDefaults.phone;
    const inheritedPcc = feature.properties.pccName ?? canalDefaults.pccName;

    if (
      inheritedVhf === feature.properties.vhfChannel &&
      inheritedPhone === feature.properties.phone &&
      inheritedPcc === feature.properties.pccName
    ) {
      return feature;
    }

    return {
      ...feature,
      properties: {
        ...feature.properties,
        vhfChannel: inheritedVhf,
        phone: inheritedPhone,
        pccName: inheritedPcc,
        source: mergeSources(feature.properties.source, "canal_inferred"),
        dataQuality: (feature.properties.dataQuality === "verified" ? "verified" : "inferred") as LockDataQuality,
      },
    };
  });

  return {
    type: "FeatureCollection",
    features,
  };
}
