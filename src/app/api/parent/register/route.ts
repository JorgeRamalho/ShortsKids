import { createParentSession, hashPin } from "@/lib/auth";
import {
  createParentAccountFromRegister,
  DuplicateParentEmailError,
} from "@/lib/db/parent-users";
import { validateParentRegister, type ParentRegisterInput } from "@/lib/parent-account";
import { updateStore } from "@/lib/store";

export async function POST(request: Request) {
  const body = (await request.json()) as ParentRegisterInput;
  const validationError = validateParentRegister(body);
  if (validationError) {
    return Response.json({ error: validationError }, { status: 400 });
  }

  const pin = hashPin(body.pin);

  try {
    const account = await createParentAccountFromRegister(body);
    await updateStore((current) => {
      const next = {
        ...current,
        pinSalt: pin.salt,
        pinHash: pin.hash,
        pinIsDefault: false,
      };
      delete next.parentAccount;
      return next;
    });

    await createParentSession(account.id);
    return Response.json({ ok: true, pinIsDefault: false });
  } catch (error) {
    if (error instanceof DuplicateParentEmailError) {
      return Response.json({ error: error.message }, { status: 409 });
    }
    throw error;
  }
}