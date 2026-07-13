import type { VnfLockContact } from "../vnf/parseVnfContacts";

const EURIS_COMPACT_LOCKS_URL = "https://www.eurisportal.eu/visuris/api/Locks_v2/GetCompactLocks";
const PAGE_SIZE = 100;

type EurisCompactLock = {
  locode: string;
  objectName: string;
  objectNameFolded?: string;
  nationalObjectName?: string;
  nationalObjectNameFolded?: string;
  waterwayName?: string;
  loname?: string;
  comcha?: string | null;
  contactPhone?: string | null;
};

type EurisCompactLocksResponse = {
  items?: EurisCompactLock[];
};

function normalizeEurisPhone(value: string): string {
  const digits = value.replace(/\D/g, "");

  if (digits.startsWith("33") && digits.length === 11) {
    const local = digits.slice(2);
    return `0${local.slice(0, 1)} ${local.slice(1, 3)} ${local.slice(3, 5)} ${local.slice(5, 7)} ${local.slice(7, 9)}`;
  }

  if (digits.length === 10 && digits.startsWith("0")) {
    return `${digits.slice(0, 2)} ${digits.slice(2, 4)} ${digits.slice(4, 6)} ${digits.slice(6, 8)} ${digits.slice(8, 10)}`;
  }

  return value.trim();
}

function buildAliases(lock: EurisCompactLock): string[] {
  return Array.from(
    new Set(
      [
        lock.nationalObjectName,
        lock.objectName,
        lock.objectNameFolded,
        lock.nationalObjectNameFolded,
        lock.loname,
        lock.loname ? `Ecluse de ${lock.loname}` : undefined,
        lock.loname ? `Ecluse ${lock.loname}` : undefined,
      ]
        .map((value) => value?.trim())
        .filter((value): value is string => Boolean(value)),
    ),
  );
}

function toContact(lock: EurisCompactLock): VnfLockContact {
  const names = buildAliases(lock);
  const vhfChannel = lock.comcha?.trim() || undefined;
  const phone = lock.contactPhone?.trim() ? normalizeEurisPhone(lock.contactPhone) : undefined;

  return {
    name: names[0] || lock.objectName,
    names,
    locode: lock.locode,
    vhfChannel,
    phone,
    waterwayHint: lock.waterwayName || undefined,
    pccName: lock.loname || undefined,
    sourcePdf: "euris",
  };
}

async function fetchFrancePage(skip: number): Promise<EurisCompactLock[]> {
  const params = new URLSearchParams({
    $filter: "startswith(locode,'FR')",
    $top: String(PAGE_SIZE),
    $skip: String(skip),
  });
  const response = await fetch(`${EURIS_COMPACT_LOCKS_URL}?${params.toString()}`, {
    headers: {
      Accept: "application/json",
      "User-Agent": "Parbatte/0.1 (river navigation app; contact: dev@parbatte.local)",
    },
  });

  if (!response.ok) {
    throw new Error(`EuRIS compact locks failed at skip ${skip} (${response.status}).`);
  }

  const payload = (await response.json()) as EurisCompactLocksResponse;
  return payload.items || [];
}

export async function fetchEurisContacts(): Promise<VnfLockContact[]> {
  const contacts: VnfLockContact[] = [];

  for (let skip = 0; skip < 10000; skip += PAGE_SIZE) {
    const page = await fetchFrancePage(skip);
    contacts.push(...page.map(toContact));
    console.log(`Fetched ${page.length} EuRIS locks (skip ${skip})`);

    if (page.length < PAGE_SIZE) {
      break;
    }
  }

  return contacts;
}
