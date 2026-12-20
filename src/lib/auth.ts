import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "shortskids_parent";

function secret() {
  return process.env.PARENT_SESSION_SECRET || "shortskids-dev-secret";
}

export function hashPin(pin: string, salt = randomBytes(16).toString("hex")) {
  const hash = scryptSync(pin, salt, 32).toString("hex");
  return { salt, hash };
}

export function verifyPin(pin: string, salt: string, hash: string) {
  const next = scryptSync(pin, salt, 32);
  const prev = Buffer.from(hash, "hex");
  if (next.length !== prev.length) return false;
  return timingSafeEqual(next, prev);
}

export function hashSecret(value: string, salt = randomBytes(16).toString("hex")) {
  const hash = scryptSync(value, salt, 32).toString("hex");
  return { salt, hash };
}

export function verifySecret(value: string, salt: string, hash: string) {
  return verifyPin(value, salt, hash);
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("hex");
}

function parseSessionToken(token: string) {
  const parts = token.split(".");
  if (parts.length === 2) {
    const [issued, mac] = parts;
    if (!issued || !mac) return null;
    const payload = issued;
    return { issued, accountId: undefined as string | undefined, mac, payload };
  }
  if (parts.length === 3) {
    const [issued, accountId, mac] = parts;
    if (!issued || !accountId || !mac) return null;
    return { issued, accountId, mac, payload: `${issued}.${accountId}` };
  }
  return null;
}

function sessionIsFresh(issued: string) {
  const age = Date.now() - Number(issued);
  return Number.isFinite(age) && age >= 0 && age <= 8 * 60 * 60 * 1000;
}

export async function createParentSession(accountId?: string) {
  const issued = Date.now().toString();
  const payload = accountId ? `${issued}.${accountId}` : issued;
  const token = accountId ? `${payload}.${sign(payload)}` : `${issued}.${sign(issued)}`;
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

export async function clearParentSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function isParentSession() {
  return Boolean(await readParentSession());
}

export async function getParentSessionAccountId() {
  const session = await readParentSession();
  return session?.accountId;
}

async function readParentSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const parsed = parseSessionToken(token);
  if (!parsed || !sessionIsFresh(parsed.issued)) return null;
  const expected = sign(parsed.payload);
  try {
    if (!timingSafeEqual(Buffer.from(parsed.mac), Buffer.from(expected))) return null;
  } catch {
    return null;
  }
  return { accountId: parsed.accountId };
}