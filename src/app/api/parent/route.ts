import { clearParentSession, createParentSession, hashPin, isParentSession, verifyPin } from "@/lib/auth";
import { readStore, updateStore } from "@/lib/store";

export async function GET() {
  return Response.json({ unlocked: await isParentSession() });
}

export async function POST(request: Request) {
  const body = (await request.json()) as { pin?: string; nextPin?: string; action?: string };
  if (body.action === "logout") {
    await clearParentSession();
    return Response.json({ ok: true });
  }

  const store = await readStore();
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
