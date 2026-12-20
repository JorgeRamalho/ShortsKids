import { index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** Responsáveis cadastrados — persistência em SQLite (local) ou via migração futura para Postgres. */
export const parentAccounts = sqliteTable(
  "parent_accounts",
  {
    id: text("id").primaryKey().notNull(),
    fullName: text("full_name").notNull(),
    email: text("email").notNull().unique(),
    phone: text("phone").notNull(),
    cpfSalt: text("cpf_salt").notNull(),
    cpfHash: text("cpf_hash").notNull(),
    birthDate: text("birth_date").notNull(),
    city: text("city").notNull(),
    state: text("state").notNull(),
    relationship: text("relationship").notNull(),
    childrenCount: integer("children_count").notNull(),
    childAgeBand: text("child_age_band").notNull(),
    passwordSalt: text("password_salt").notNull(),
    passwordHash: text("password_hash").notNull(),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [index("parent_accounts_email_idx").on(table.email)],
);

export type ParentAccountRow = typeof parentAccounts.$inferSelect;
export type NewParentAccountRow = typeof parentAccounts.$inferInsert;

/** Shorts favoritados por conta de responsável (sincroniza entre aparelhos quando logado). */
export const parentFavoriteVideos = sqliteTable(
  "parent_favorite_videos",
  {
    parentAccountId: text("parent_account_id")
      .notNull()
      .references(() => parentAccounts.id, { onDelete: "cascade" }),
    videoId: text("video_id").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.parentAccountId, table.videoId] }),
    index("parent_favorite_videos_parent_idx").on(table.parentAccountId),
  ],
);

export type ParentFavoriteVideoRow = typeof parentFavoriteVideos.$inferSelect;