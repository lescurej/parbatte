export type VnfLockContact = {
  name: string;
  names?: string[];
  locode?: string;
  vhfChannel?: string;
  phone?: string;
  pccName?: string;
  routeName?: string;
  waterwayHint?: string;
  sourcePdf: string;
};

const PHONE_PATTERN = "0[1-9](?:[ .-]?\\d{2}){4}";
const INVALID_NAME_PATTERN =
  /secteur|réseau|reseau|bateau|traversée|travers|navigation|annonces|recommand|obligation|confluence|veille|maritime|pk\s+\d|--\s*\d+\s+of/i;

function normalizePhone(value: string): string {
  const digits = value.replace(/\D/g, "");

  if (digits.length !== 10) {
    return value.trim();
  }

  return `${digits.slice(0, 2)} ${digits.slice(2, 4)} ${digits.slice(4, 6)} ${digits.slice(6, 8)} ${digits.slice(8, 10)}`;
}

function cleanLockName(value: string): string {
  return value
    .replaceAll("’", "'")
    .replace(/^[\s|,-]+|[\s|,-]+$/g, "")
    .replace(/^écluse\s+(?:de\s+|d'|n°\s*\d+\s+de\s+|n°\s*\d+\s+)?/i, "")
    .replace(/^ecluse\s+(?:de\s+|d'|n°\s*\d+\s+de\s+|n°\s*\d+\s+)?/i, "")
    .replace(/^d'/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isValidContactName(name: string): boolean {
  if (name.length < 3 || name.length > 80) {
    return false;
  }

  if (INVALID_NAME_PATTERN.test(name)) {
    return false;
  }

  if (/\d{2}\s\d{2}\s\d{2}/.test(name)) {
    return false;
  }

  return true;
}

function upsertContact(
  contacts: Map<string, VnfLockContact>,
  contact: VnfLockContact,
): void {
  const key = (contact.locode || contact.name).toLowerCase();
  const existing = contacts.get(key);

  if (!existing) {
    contacts.set(key, contact);
    return;
  }

  contacts.set(key, {
    ...existing,
    names: Array.from(new Set([...(existing.names || [existing.name]), ...(contact.names || [contact.name])])),
    vhfChannel: contact.vhfChannel ?? existing.vhfChannel,
    phone: contact.phone ?? existing.phone,
    pccName: contact.pccName ?? existing.pccName,
    routeName: contact.routeName ?? existing.routeName,
    waterwayHint: contact.waterwayHint ?? existing.waterwayHint,
    sourcePdf: existing.sourcePdf.includes(contact.sourcePdf)
      ? existing.sourcePdf
      : `${existing.sourcePdf},${contact.sourcePdf}`,
  });
}

function parseTabSeparatedRows(text: string, sourcePdf: string, contacts: Map<string, VnfLockContact>): void {
  const phoneRegex = new RegExp(`^${PHONE_PATTERN}$`);
  const lines = text.split(/\r?\n/);

  for (const line of lines) {
    if (!line.includes("\t")) {
      continue;
    }

    const parts = line.split("\t").map((part) => part.trim()).filter(Boolean);

    if (parts.length === 3 && /^\d{1,2}$/.test(parts[1]) && phoneRegex.test(parts[2])) {
      const name = cleanLockName(parts[0]);

      if (!isValidContactName(name)) {
        continue;
      }

      upsertContact(contacts, {
        name,
        vhfChannel: parts[1],
        phone: normalizePhone(parts[2]),
        sourcePdf,
      });
      continue;
    }

    if (parts.length === 2 && phoneRegex.test(parts[1])) {
      const lockPhoneMatch = parts[0].match(
        new RegExp(`^Écluse\\s+(?:de\\s+|d'|n°\\s*\\d+\\s+de\\s+)?(.+?)\\s+(${PHONE_PATTERN})$`, "i"),
      );

      if (lockPhoneMatch) {
        const name = cleanLockName(lockPhoneMatch[1]);

        if (!isValidContactName(name)) {
          continue;
        }

        upsertContact(contacts, {
          name,
          phone: normalizePhone(lockPhoneMatch[2]),
          sourcePdf,
        });
      }
    }
  }
}

function parseCompactRhoneTable(text: string, sourcePdf: string, contacts: Map<string, VnfLockContact>): void {
  const marker = "Écluse Canal VHF Téléphone";
  const markerIndex = text.indexOf(marker);

  if (markerIndex === -1) {
    return;
  }

  const section = text.slice(markerIndex, markerIndex + 2500);
  const entryPattern = new RegExp(
    `([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'’().\\- ]+?)\\s+(\\d{1,2})\\s+(${PHONE_PATTERN})`,
    "g",
  );

  for (const match of section.matchAll(entryPattern)) {
    const name = cleanLockName(match[1]);

    if (!isValidContactName(name)) {
      continue;
    }

    upsertContact(contacts, {
      name,
      vhfChannel: match[2],
      phone: normalizePhone(match[3]),
      sourcePdf,
    });
  }
}

function parseLoosePhoneMentions(text: string, sourcePdf: string, contacts: Map<string, VnfLockContact>): void {
  const pattern = new RegExp(
    `Écluse\\s+(?:de\\s+|d'|n°\\s*\\d+\\s+de\\s+)?([^\\n,.;]{3,60}).{0,40}(?:Tél\\.?|Téléphone)\\s*:?\\s*(${PHONE_PATTERN})`,
    "gi",
  );

  for (const match of text.matchAll(pattern)) {
    const name = cleanLockName(match[1]);

    if (!isValidContactName(name)) {
      continue;
    }

    upsertContact(contacts, {
      name,
      phone: normalizePhone(match[2]),
      sourcePdf,
    });
  }
}

function parseInlineVhfMentions(text: string, sourcePdf: string, contacts: Map<string, VnfLockContact>): void {
  const lines = text.split(/\r?\n/);

  for (const line of lines) {
    const inlineVhfMatch = line.match(/VHF\s+canal\s+(\d{1,2})/i);

    if (!inlineVhfMatch) {
      continue;
    }

    const lockMatch = line.match(/Écluse\s+(?:de\s+|d'|n°\s*\d+\s+de\s+)?([A-Za-zÀ-ÿ'’\- ]{3,40})/i);

    if (!lockMatch) {
      continue;
    }

    const name = cleanLockName(lockMatch[1]);

    if (!isValidContactName(name)) {
      continue;
    }

    upsertContact(contacts, {
      name,
      vhfChannel: inlineVhfMatch[1],
      sourcePdf,
    });
  }
}

export function parseVnfContacts(text: string, sourcePdf: string): VnfLockContact[] {
  const contacts = new Map<string, VnfLockContact>();
  const normalizedText = text.replace(/\r/g, "");

  parseTabSeparatedRows(normalizedText, sourcePdf, contacts);
  parseCompactRhoneTable(normalizedText, sourcePdf, contacts);
  parseLoosePhoneMentions(normalizedText, sourcePdf, contacts);
  parseInlineVhfMentions(normalizedText, sourcePdf, contacts);

  return Array.from(contacts.values()).filter((contact) => contact.phone || contact.vhfChannel);
}

export function dedupeVnfContacts(contacts: VnfLockContact[]): VnfLockContact[] {
  const merged = new Map<string, VnfLockContact>();

  for (const contact of contacts) {
    upsertContact(merged, contact);
  }

  return Array.from(merged.values()).sort((left, right) => left.name.localeCompare(right.name));
}
