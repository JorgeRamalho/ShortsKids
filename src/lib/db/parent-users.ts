import { randomUUID } from "crypto";
import { count, eq } from "drizzle-orm";
import type { ParentRegisterInput } from "@/lib/parent-account";
import { normalizeEmail } from "@/lib/parent-account";
import { hashSecret } from "@/lib/auth";
import type { AgeBand, ParentAccount } from "@/lib/types";
import { ensureUserDatabase, getDb } from "./index";
import { parentAccounts, type ParentAccountRow } from "./schema";

function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

function rowToAccount(row: ParentAccountRow): ParentAccount {
  return {
    id: row.id,
    fullName: row.fullName,
    email: row.email,
    phone: row.phone,
    cpfSalt: row.cpfSalt,
    cpfHash: row.cpfHash,
    birthDate: row.birthDate,
    city: row.city,
    state: row.state,
    relationship: row.relationship,
    childrenCount: row.childrenCount,
    childAgeBand: row.childAgeBand as AgeBand,
    passwordSalt: row.passwordSalt,
    passwordHash: row.passwordHash,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function toParentProfile(account: ParentAccount) {
  return {
    fullName: account.fullName,
    email: account.email,
    city: account.city,
    state: account.state,
    relationship: account.relationship,
  };
}

export async function countParentAccounts() {
  await ensureUserDatabase();
  const db = getDb();
  const [row] = await db.select({ total: count() }).from(parentAccounts);
  return row?.total ?? 0;
}

export async function findParentAccountByEmail(email: string) {
  await ensureUserDatabase();
  const db = getDb();
  const normalized = normalizeEmail(email);
  const rows = await db
    .select()
    .from(parentAccounts)
    .where(eq(parentAccounts.email, normalized))
    .limit(1);
  return rows[0] ? rowToAccount(rows[0]) : null;
}

export async function findParentAccountById(id: string) {
  await ensureUserDatabase();
  const db = getDb();
  const rows = await db.select().from(parentAccounts).where(eq(parentAccounts.id, id)).limit(1);
  return rows[0] ? rowToAccount(rows[0]) : null;
}

export async function createParentAccountFromRegister(body: ParentRegisterInput) {
  await ensureUserDatabase();
  const db = getDb();
  const email = normalizeEmail(body.email);
  const existing = await findParentAccountByEmail(email);
  if (existing) {
    throw new DuplicateParentEmailError();
  }

  const password = hashSecret(body.password);
  const cpf = hashSecret(digitsOnly(body.cpf));
  const now = new Date().toISOString();

  const row: typeof parentAccounts.$inferInsert = {
    id: randomUUID(),
    fullName: body.fullName.trim(),
    email,
    phone: digitsOnly(body.phone),
    cpfSalt: cpf.salt,
    cpfHash: cpf.hash,
    birthDate: body.birthDate,
    city: body.city.trim(),
    state: body.state,
    relationship: body.relationship,
    childrenCount: body.childrenCount,
    childAgeBand: body.childAgeBand,
    passwordSalt: password.salt,
    passwordHash: password.hash,
    createdAt: now,
    updatedAt: now,
  };

  await db.insert(parentAccounts).values(row);
  return rowToAccount(row);
}

export async function importLegacyParentAccount(account: ParentAccount) {
  await ensureUserDatabase();
  const db = getDb();
  const existing = await findParentAccountByEmail(account.email);
  if (existing) return existing;

  await db.insert(parentAccounts).values({
    id: account.id,
    fullName: account.fullName,
    email: account.email,
    phone: account.phone,
    cpfSalt: account.cpfSalt,
    cpfHash: account.cpfHash,
    birthDate: account.birthDate,
    city: account.city,
    state: account.state,
    relationship: account.relationship,
    childrenCount: account.childrenCount,
    childAgeBand: account.childAgeBand,
    passwordSalt: account.passwordSalt,
    passwordHash: account.passwordHash,
    createdAt: account.createdAt,
    updatedAt: account.updatedAt,
  });
  return account;
}

export class DuplicateParentEmailError extends Error {
  constructor() {
    super("Este e-mail já está cadastrado. Use Entrar ou recupere o acesso.");
    this.name = "DuplicateParentEmailError";
  }
}