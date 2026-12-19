import { isParentSession } from "@/lib/auth";
import { readStore, updateStore } from "@/lib/store";
import type { AppSettings } from "@/lib/types";

export async function GET() {
  const store = await readStore();
  return Response.json({ settings: store.settings });
}

export async function POST(request: Request) {
  if (!(await isParentSession())) {
    return Response.json({ error: "Área do responsável bloqueada." }, { status: 401 });
  }
  const body = (await request.json()) as Partial<AppSettings>;
  const store = await updateStore((current) => ({
    ...current,
    settings: { ...current.settings, ...body },
  }));
  return Response.json({ settings: store.settings });
}

export async function PUT() {
  const store = await readStore();
  return Response.json({ settings: store.settings });
}
