import { readStore, updateStore } from "@/lib/store";
import { importLegacyParentAccount } from "./parent-users";

let legacyMigrated = false;

/** Move `parentAccount` do store.json para o banco na primeira requisição. */
export async function migrateLegacyParentFromStore() {
  if (legacyMigrated) return;
  legacyMigrated = true;

  const store = await readStore();
  const legacy = store.parentAccount;
  if (!legacy) return;

  await importLegacyParentAccount(legacy);
  await updateStore((current) => {
    const next = { ...current };
    delete next.parentAccount;
    return next;
  });
}