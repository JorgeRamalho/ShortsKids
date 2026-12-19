import { isParentSession } from "@/lib/auth";
import { runScan } from "@/lib/pipeline";

export async function POST() {
  if (!(await isParentSession())) {
    return Response.json({ error: "Área do responsável bloqueada." }, { status: 401 });
  }
  const result = await runScan();
  return Response.json({ result });
}
