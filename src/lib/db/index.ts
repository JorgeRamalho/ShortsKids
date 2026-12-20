import { copyFileSync, existsSync, mkdirSync } from "fs";
import os from "os";
import path from "path";
import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "./schema";

export type AppDatabase = BetterSQLite3Database<typeof schema>;

let sqlite: Database.Database | null = null;
let database: AppDatabase | null = null;
let ready = false;

/** Fora da pasta do projeto para o Turbopack não tentar ler `.db-shm` durante o scan do CSS. */
export function resolveUserDatabasePath() {
  if (process.env.SHORTSKIDS_SQLITE_PATH) {
    return process.env.SHORTSKIDS_SQLITE_PATH;
  }
  if (process.env.VERCEL === "1") {
    return path.join("/tmp", "shortskids-users.db");
  }
  return path.join(os.homedir(), ".shortskids", "users.db");
}

function migrateLegacyDbFile(targetPath: string) {
  const legacy = path.join(process.cwd(), "data", "users.db");
  if (existsSync(targetPath) || !existsSync(legacy)) return;
  mkdirSync(path.dirname(targetPath), { recursive: true });
  copyFileSync(legacy, targetPath);
}

export function getSqlite() {
  if (!sqlite) {
    const file = resolveUserDatabasePath();
    migrateLegacyDbFile(file);
    mkdirSync(path.dirname(file), { recursive: true });
    sqlite = new Database(file);
    // DELETE evita arquivos -wal/-shm no disco (o Turbopack pode varrer a pasta do projeto).
    sqlite.pragma("journal_mode = DELETE");
    sqlite.pragma("foreign_keys = ON");
  }
  return sqlite;
}

export function getDb(): AppDatabase {
  if (!database) {
    database = drizzle(getSqlite(), { schema });
  }
  return database;
}

export function runMigrations() {
  if (ready) return;
  const db = getDb();
  migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  ready = true;
}

export async function ensureUserDatabase() {
  runMigrations();
  const { migrateLegacyParentFromStore } = await import("./migrate-legacy-store");
  await migrateLegacyParentFromStore();
}