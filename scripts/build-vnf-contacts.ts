import { fetchVnfContactsFromPdfs, saveVnfContacts } from "./lib/vnf/fetchVnfContacts";

async function main(): Promise<void> {
  const contacts = await fetchVnfContactsFromPdfs();
  await saveVnfContacts(contacts);
  console.log(`Saved ${contacts.length} VNF contacts`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown VNF contacts build error";
  console.error(message);
  process.exit(1);
});
