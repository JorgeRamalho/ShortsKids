import { isParentSession } from "@/lib/auth";
import { runLab } from "@/lib/lab";

export async function GET() {
  if (!(await isParentSession())) {
    return Response.json({ error: "Área do responsável bloqueada." }, { status: 401 });
  }
  const cases = runLab();
  return Response.json({
    cases,
    passed: cases.filter((item) => item.passed).length,
    total: cases.length,
  });
}
