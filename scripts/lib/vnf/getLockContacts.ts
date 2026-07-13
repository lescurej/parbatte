import { fetchEurisContacts } from "../euris/eurisContacts";
import { getVnfContacts } from "./fetchVnfContacts";
import { dedupeVnfContacts, type VnfLockContact } from "./parseVnfContacts";

export async function getLockContacts(options?: { refreshVnf?: boolean }): Promise<VnfLockContact[]> {
  const [eurisContacts, vnfContacts] = await Promise.all([
    fetchEurisContacts().catch((error: unknown) => {
      const message = error instanceof Error ? error.message : "Unknown EuRIS contacts error";
      console.warn(`EuRIS contacts skipped: ${message}`);
      return [];
    }),
    getVnfContacts({ refresh: options?.refreshVnf }).catch((error: unknown) => {
      const message = error instanceof Error ? error.message : "Unknown VNF contacts error";
      console.warn(`VNF contacts skipped: ${message}`);
      return [];
    }),
  ]);

  return dedupeVnfContacts([...eurisContacts, ...vnfContacts]);
}
