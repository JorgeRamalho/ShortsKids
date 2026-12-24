import fs from "node:fs";
import path from "node:path";

function parseSpecFile(filePath) {
  const src = fs.readFileSync(filePath, "utf8");
  const rel = path.basename(filePath);
  const describes = [...src.matchAll(/test\.describe\(\s*["'`]([^"'`]+)["'`]/g)].map((m) => m[1]);
  const tests = [...src.matchAll(/test\(\s*["'`]([^"'`]+)["'`]/g)].map((m) => m[1]);
  const gotos = [...src.matchAll(/page\.goto\(\s*["'`]([^"'`]+)["'`]/g)].map((m) => m[1]);
  const gotosFile = [...src.matchAll(/page\.goto\(\s*(\w+)/g)].map((m) => m[1]);
  const roles = [...src.matchAll(/getByRole\(\s*["'`](\w+)["'`]\s*,\s*\{\s*name:\s*([^}]+)\}/g)].map(
    (m) => ({ role: m[1], name: m[2].trim() }),
  );
  const labels = [...src.matchAll(/getByLabel\(\s*([^)]+)\)/g)].map((m) => m[1].trim());
  const expects = [...src.matchAll(/expect\([^)]+\)\.(toHaveURL|toBeVisible|toEqual|toContainText)\(/g)].map(
    (m) => m[1],
  );

  return {
    file: rel,
    describes,
    tests,
    navigationTargets: [...new Set(gotos)],
    dynamicGotoVars: gotosFile,
    locators: { roles: roles.slice(0, 30), labels: labels.slice(0, 20) },
    assertionKinds: [...new Set(expects)],
  };
}

export function parseE2eSuite(e2eDir) {
  if (!fs.existsSync(e2eDir)) return { files: [], totals: { tests: 0, describes: 0 } };
  const files = fs
    .readdirSync(e2eDir)
    .filter((f) => f.endsWith(".spec.ts") && f !== "project-documentation.spec.ts")
    .map((f) => parseSpecFile(path.join(e2eDir, f)));

  const totals = {
    tests: files.reduce((n, f) => n + f.tests.length, 0),
    describes: files.reduce((n, f) => n + f.describes.length, 0),
  };
  return { files, totals };
}

export function guaranteesFromE2e(parsed) {
  const lines = [];
  for (const file of parsed.files) {
    for (const title of file.tests) {
      lines.push({ suite: file.describes[0] ?? file.file, test: title, file: file.file });
    }
  }
  return lines;
}