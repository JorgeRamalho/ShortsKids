import fs from "node:fs";
import path from "node:path";

const PAGE_FILE = "page.tsx";
const ROUTE_FILE = "route.ts";

function walk(dir, predicate) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, name.name);
    if (name.isDirectory()) out.push(...walk(full, predicate));
    else if (predicate(full)) out.push(full);
  }
  return out;
}

function appRouteFromPage(filePath, appDir) {
  const rel = path.relative(appDir, filePath).replace(/\\/g, "/");
  const dir = path.dirname(rel);
  if (dir === ".") return "/";
  const seg = dir.replace(/\[(\w+)\]/g, ":$1");
  return `/${seg}`;
}

function apiRouteFromFile(filePath, apiDir) {
  const rel = path.relative(apiDir, filePath).replace(/\\/g, "/");
  const dir = path.dirname(rel);
  const base = dir === "." ? "" : `/${dir.replace(/\[(\w+)\]/g, ":$1")}`;
  return `/api${base}`.replace(/\/route\.ts$/, "").replace(/\/route$/, "") || "/api";
}

function httpMethodsFromRoute(filePath) {
  const src = fs.readFileSync(filePath, "utf8");
  const methods = [];
  const re = /export\s+async\s+function\s+(GET|POST|PUT|PATCH|DELETE)\b/g;
  let m;
  while ((m = re.exec(src))) methods.push(m[1]);
  return [...new Set(methods)];
}

function firstCommentSummary(filePath) {
  const src = fs.readFileSync(filePath, "utf8");
  const block = src.match(/\/\*\*([\s\S]*?)\*\//);
  if (block) {
    return block[1]
      .split("\n")
      .map((l) => l.replace(/^\s*\*\s?/, "").trim())
      .filter(Boolean)
      .slice(0, 3)
      .join(" ");
  }
  const line = src.match(/^\s*\/\/\s*(.+)$/m);
  return line?.[1]?.trim() ?? "";
}

export function scanProject(root) {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  const appDir = path.join(root, "src", "app");
  const apiDir = path.join(appDir, "api");
  const componentsDir = path.join(root, "src", "components");
  const libDir = path.join(root, "src", "lib");

  const pages = walk(appDir, (f) => f.endsWith(PAGE_FILE) && !f.includes(`${path.sep}api${path.sep}`));
  const routes = pages.map((f) => ({
    path: appRouteFromPage(f, appDir),
    file: path.relative(root, f).replace(/\\/g, "/"),
    summary: firstCommentSummary(f),
  }));
  routes.sort((a, b) => a.path.localeCompare(b.path));

  const apiFiles = walk(apiDir, (f) => f.endsWith(ROUTE_FILE));
  const api = apiFiles.map((f) => ({
    path: apiRouteFromFile(f, apiDir),
    file: path.relative(root, f).replace(/\\/g, "/"),
    methods: httpMethodsFromRoute(f),
  }));
  api.sort((a, b) => a.path.localeCompare(b.path));

  const components = walk(componentsDir, (f) => f.endsWith(".tsx")).map((f) => ({
    name: path.basename(f, ".tsx"),
    file: path.relative(root, f).replace(/\\/g, "/"),
  }));

  const lib = walk(libDir, (f) => f.endsWith(".ts") && !f.includes(`${path.sep}db${path.sep}`)).map((f) => ({
    name: path.basename(f, ".ts"),
    file: path.relative(root, f).replace(/\\/g, "/"),
  }));

  const readme = fs.existsSync(path.join(root, "README.md"))
    ? fs.readFileSync(path.join(root, "README.md"), "utf8")
    : "";

  return {
    scannedAt: new Date().toISOString(),
    project: {
      name: pkg.name,
      version: pkg.version,
      description: readme.split("\n").slice(2, 6).join("\n").trim(),
    },
    routes,
    api,
    components,
    lib,
  };
}

export function writeScanCache(root, data) {
  const outDir = path.join(root, "docs", "generated");
  fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, "scan.json");
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
  return file;
}