import {
  clearParentSession,
  createParentSession,
  hashPin,
  getParentSessionAccountId,
  isParentSession,
  verifyPin,
  verifySecret,
} from "@/lib/auth";
import {
  countParentAccounts,
  findParentAccountByEmail,
  findParentAccountById,
  toParentProfile,
} from "@/lib/db/parent-users";
import { normalizeEmail, validateParentLogin } from "@/lib/parent-account";
import { readStore, updateStore } from "@/lib/store";

export async function GET() {
  const hasAccount = (await countParentAccounts()) > 0;
  const accountId = await getParentSessionAccountId();
  const account = accountId ? await findParentAccountById(accountId) : null;

  return Response.json({
    unlocked: await isParentSession(),
    hasAccount,
    account: account ? toParentProfile(account) : undefined,
  });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    pin?: string;
    nextPin?: string;
    action?: string;
    mode?: "pin" | "login";
    email?: string;
    password?: string;
  };

  if (body.action === "logout") {
    await clearParentSession();
    return Response.json({ ok: true });
  }

  const store = await readStore();

  if (body.mode === "login" || (body.email && body.password)) {
    const loginError = validateParentLogin({
      email: body.email || "",
      password: body.password || "",
    });
    if (loginError) {
      return Response.json({ error: loginError }, { status: 400 });
    }

    const account = await findParentAccountByEmail(body.email || "");
    if (!account) {
      return Response.json(
        {
          error:
            "Ainda não há conta cadastrada. Crie uma conta ou use o PIN padrão deste aparelho (2468) na primeira vez.",
        },
        { status: 404 },
      );
    }

    const email = normalizeEmail(body.email || "");
    if (email !== account.email) {
      return Response.json({ error: "E-mail ou senha incorretos." }, { status: 401 });
    }

    if (!verifySecret(body.password || "", account.passwordSalt, account.passwordHash)) {
      return Response.json({ error: "E-mail ou senha incorretos." }, { status: 401 });
    }

    await createParentSession(account.id);
    return Response.json({ ok: true, pinIsDefault: store.pinIsDefault });
  }

  if (!body.pin || !verifyPin(body.pin, store.pinSalt, store.pinHash)) {
    return Response.json({ error: "PIN incorreto." }, { status: 401 });
  }

  if (body.nextPin) {
    if (!/^\d{4,8}$/.test(body.nextPin)) {
      return Response.json({ error: "O novo PIN precisa ter 4 a 8 números." }, { status: 400 });
    }
    const hashed = hashPin(body.nextPin);
    await updateStore((current) => ({
      ...current,
      pinSalt: hashed.salt,
      pinHash: hashed.hash,
      pinIsDefault: false,
    }));
  }

  await createParentSession();
  return Response.json({ ok: true, pinIsDefault: body.nextPin ? false : store.pinIsDefault });
}