import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);
process.env.VERCEL = "1";

const { readStore } = await import("../src/lib/store.ts");
const store = await readStore();
const approved = store.videos.filter((v) => v.decision === "approved").length;
console.log(`OK — ${store.videos.length} videos, ${approved} approved`);