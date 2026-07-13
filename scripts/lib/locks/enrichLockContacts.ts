import type { LockFeature, LockFeatureCollection } from "../../../src/types/lock";
import { applyCanalInheritance } from "../vnf/canalInheritance";
import { getContactMatchScore, normalizeLockName, stripGenericLockPhone } from "../../../src/utils/lockNameMatching";
import type { VnfLockContact } from "../vnf/parseVnfContacts";

export type ContactEnrichmentStats = {
  matched: number;
  withPhone: number;
  withVhf: number;
  withDirectPhone: number;
  unmatchedContacts: number;
};

const GENERIC_PHONE_DIGITS = new Set(["0800863000", "0800519665"]);
const MATCH_THRESHOLD = 70;

type ContactIndex = {
  exact: Map<string, VnfLockContact[]>;
  byToken: Map<string, VnfLockContact[]>;
};

function mergeSources(current: unknown, incoming: string): string {
  const currentValues = Array.isArray(current)
    ? current.map(String)
    : typeof current === "string"
      ? current.split(",")
      : [];
  const sources = new Set([...currentValues, ...incoming.split(",")].filter(Boolean));
  return Array.from(sources).join(",");
}

function isDirectPhone(phone?: string): boolean {
  const digits = phone?.replace(/\D/g, "");
  return Boolean(digits && !GENERIC_PHONE_DIGITS.has(digits));
}

function getAliases(contact: VnfLockContact): string[] {
  return Array.from(new Set([contact.name, ...(contact.names || [])]));
}

function getTokens(value: string): string[] {
  return normalizeLockName(value)
    .split(" ")
    .filter((token) => token.length > 3);
}

function buildContactIndex(contacts: VnfLockContact[]): ContactIndex {
  const exact = new Map<string, VnfLockContact[]>();
  const byToken = new Map<string, VnfLockContact[]>();

  for (const contact of contacts) {
    for (const alias of getAliases(contact)) {
      const key = normalizeLockName(alias);
      if (!key) {
        continue;
      }

      const exactMatches = exact.get(key) || [];
      if (!exactMatches.includes(contact)) {
        exactMatches.push(contact);
        exact.set(key, exactMatches);
      }

      for (const token of getTokens(alias)) {
        const tokenMatches = byToken.get(token) || [];
        if (!tokenMatches.includes(contact)) {
          tokenMatches.push(contact);
          byToken.set(token, tokenMatches);
        }
      }
    }
  }

  return { exact, byToken };
}

function getCandidateContacts(feature: LockFeature, index: ContactIndex): VnfLockContact[] {
  const normalizedName = normalizeLockName(feature.properties.name);
  const exactMatches = index.exact.get(normalizedName) || [];
  const tokenMatches = new Map<VnfLockContact, true>();

  for (const token of getTokens(feature.properties.name)) {
    for (const contact of index.byToken.get(token) || []) {
      tokenMatches.set(contact, true);
    }
  }

  return [...exactMatches, ...tokenMatches.keys()];
}

function findMatchingContact(
  feature: LockFeature,
  index: ContactIndex,
): VnfLockContact | undefined {
  const candidates = getCandidateContacts(feature, index);
  const scored = candidates
    .map((contact) => ({
      contact,
      score: getContactMatchScore(feature.properties.name, contact, feature.properties.waterway),
    }))
    .filter((entry) => entry.score >= MATCH_THRESHOLD)
    .sort((left, right) => right.score - left.score);

  return scored[0]?.contact;
}

function enrichFeature(feature: LockFeature, contact: VnfLockContact): LockFeature {
  const properties = feature.properties;
  const phone = stripGenericLockPhone(properties.phone ?? contact.phone);

  return {
    ...feature,
    properties: {
      ...properties,
      vhfChannel: properties.vhfChannel ?? contact.vhfChannel,
      phone,
      pccName: phone || properties.vhfChannel ? properties.pccName ?? contact.pccName : properties.pccName,
      waterway: properties.waterway || contact.waterwayHint,
      source: mergeSources(properties.source, contact.sourcePdf),
      dataQuality: phone || contact.vhfChannel ? "verified" : properties.dataQuality,
    },
  };
}

function countContacts(features: LockFeature[]): Pick<ContactEnrichmentStats, "withPhone" | "withVhf" | "withDirectPhone"> {
  let withPhone = 0;
  let withVhf = 0;
  let withDirectPhone = 0;

  for (const feature of features) {
    if (feature.properties.phone) {
      withPhone += 1;
    }

    if (feature.properties.vhfChannel) {
      withVhf += 1;
    }

    if (isDirectPhone(feature.properties.phone)) {
      withDirectPhone += 1;
    }
  }

  return { withPhone, withVhf, withDirectPhone };
}

export function enrichLocksWithContacts(
  collection: LockFeatureCollection,
  contacts: VnfLockContact[],
): { collection: LockFeatureCollection; stats: ContactEnrichmentStats } {
  const index = buildContactIndex(contacts);
  let matched = 0;

  const matchedFeatures = collection.features.map((feature) => {
    const contact = findMatchingContact(feature, index);

    if (!contact || (!contact.phone && !contact.vhfChannel)) {
      return feature;
    }

    matched += 1;
    return enrichFeature(feature, contact);
  });

  const inheritedCollection = applyCanalInheritance(
    {
      type: "FeatureCollection",
      features: matchedFeatures.map((feature) => ({
        ...feature,
        properties: {
          ...feature.properties,
          phone: stripGenericLockPhone(feature.properties.phone),
        },
      })),
    },
    contacts,
  );

  const counts = countContacts(inheritedCollection.features);

  return {
    collection: inheritedCollection,
    stats: {
      matched,
      ...counts,
      unmatchedContacts: contacts.filter((contact) => contact.phone || contact.vhfChannel).length - matched,
    },
  };
}
