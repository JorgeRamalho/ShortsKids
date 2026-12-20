import os from "os";
import path from "path";
import { defineConfig } from "drizzle-kit";

const defaultSqlitePath = path.join(os.homedir(), ".shortskids", "users.db");

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.SHORTSKIDS_SQLITE_PATH || defaultSqlitePath,
  },
});