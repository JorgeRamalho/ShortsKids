import { writeFileSync, mkdirSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(dir, "..");
process.chdir(root);

const { createDefaultStore } = await import("../src/lib/store.ts");

const data = await createDefaultStore();
const approved = data.videos.filter((v) => v.decision === "approved").length;
const outDir = path.join(root, "data");
mkdirSync(outDir, { recursive: true });
const out = path.join(outDir, "store.default.json");
writeFileSync(out, JSON.stringify(data, null, 2), "utf8");
console.log(`Wrote ${out} — ${data.videos.length} videos, ${approved} approved`);