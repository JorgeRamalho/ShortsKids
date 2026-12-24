#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CONDUCT_VERSION, STAGES, conductMarkdown } from "./lib/conduct.mjs";
import { parseE2eSuite } from "./lib/e2e-parser.mjs";
import { renderMarkdownBundle } from "./lib/render-markdown.mjs";
import { renderDocsHtml } from "./lib/render-html.mjs";
import { scanProject, writeScanCache } from "./lib/scan.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(dir, "..", "..");

function readJsonIfExists(file) {
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function cmdScan() {
  const scan = scanProject(root);
  const out = writeScanCache(root, scan);
  console.log(`Scan gravado em ${path.relative(root, out)}`);
  console.log(
    `${scan.routes.length} rotas, ${scan.api.length} APIs, ${scan.components.length} componentes`,
  );
  return scan;
}

function cmdBuild() {
  const scanPath = path.join(root, "docs", "generated", "scan.json");
  const scan = fs.existsSync(scanPath) ? readJsonIfExists(scanPath) : scanProject(root);
  if (!fs.existsSync(scanPath)) writeScanCache(root, scan);

  const e2e = parseE2eSuite(path.join(root, "e2e"));
  const manifest = readJsonIfExists(path.join(root, "docs", ".doc-manifest.json"));
  const conduct = conductMarkdown();

  const markdown = renderMarkdownBundle({ scan, e2e, manifest, conduct });
  const docsDir = path.join(root, "docs");
  fs.mkdirSync(docsDir, { recursive: true });
  fs.mkdirSync(path.join(docsDir, "generated"), { recursive: true });

  for (const [name, content] of Object.entries(markdown)) {
    const target = path.join(docsDir, name);
    fs.writeFileSync(target, content, "utf8");
    console.log("Wrote", path.relative(root, target));
  }

  const bundle = {
    meta: {
      generatedAt: new Date().toISOString(),
      conductVersion: CONDUCT_VERSION,
    },
    conduct: { stages: STAGES },
    project: scan.project,
    scan,
    e2e,
    manifest,
  };
  const bundlePath = path.join(docsDir, "generated", "docs.json");
  fs.writeFileSync(bundlePath, JSON.stringify(bundle, null, 2), "utf8");
  console.log("Wrote", path.relative(root, bundlePath));

  fs.writeFileSync(path.join(docsDir, "index.html"), renderDocsHtml(), "utf8");
  console.log("Wrote docs/index.html");
}

const cmd = process.argv[2] ?? "build";

process.chdir(root);

switch (cmd) {
  case "scan":
    cmdScan();
    break;
  case "build":
    cmdBuild();
    break;
  case "all":
    cmdScan();
    cmdBuild();
    break;
  default:
    console.error(`Uso: node tools/docgen/cli.mjs [scan|build|all]`);
    process.exit(1);
}