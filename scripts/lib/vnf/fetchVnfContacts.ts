import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dedupeVnfContacts, parseVnfContacts, type VnfLockContact } from "./parseVnfContacts";
import { fetchPdfText } from "./fetchPdfText";
import { VNF_BATELLERIE_PDFS } from "./vnfBatelleriePdfs";
import { writeJsonFile } from "../core/writeJsonFile";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const VNF_CONTACTS_FILE = path.resolve(scriptDirectory, "../data/vnf-lock-contacts.json");

export async function fetchVnfContactsFromPdfs(): Promise<VnfLockContact[]> {
  const contacts: VnfLockContact[] = [];

  for (const pdfSource of VNF_BATELLERIE_PDFS) {
    console.log(`Parsing ${pdfSource.label}...`);
    const text = await fetchPdfText(pdfSource.url);
    const parsed = parseVnfContacts(text, pdfSource.id);
    console.log(`Extracted ${parsed.length} contacts from ${pdfSource.id}`);
    contacts.push(...parsed);
  }

  return dedupeVnfContacts(contacts);
}

async function loadCachedVnfContacts(): Promise<VnfLockContact[] | null> {
  try {
    const raw = await readFile(VNF_CONTACTS_FILE, "utf8");
    const payload = JSON.parse(raw) as { contacts?: VnfLockContact[] };

    if (!Array.isArray(payload.contacts)) {
      return null;
    }

    return payload.contacts;
  } catch {
    return null;
  }
}

export async function saveVnfContacts(contacts: VnfLockContact[]): Promise<void> {
  await writeJsonFile(VNF_CONTACTS_FILE, {
    updatedAt: new Date().toISOString(),
    contacts,
  });
}

export async function getVnfContacts(options?: { refresh?: boolean }): Promise<VnfLockContact[]> {
  if (!options?.refresh) {
    const cached = await loadCachedVnfContacts();

    if (cached && cached.length > 0) {
      console.log(`Loaded ${cached.length} cached VNF contacts`);
      return cached;
    }
  }

  const contacts = await fetchVnfContactsFromPdfs();
  await saveVnfContacts(contacts);
  return contacts;
}
