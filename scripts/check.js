import { readdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";

const files = [];
for (const dir of ["src", "public", "scripts", "test"]) {
  for (const f of await readdir(dir, { recursive: true })) if (/\.(m?js)$/.test(f)) files.push(path.join(dir, f));
}
const bad = files.filter((f) => spawnSync(process.execPath, ["--check", f], { stdio: "inherit" }).status !== 0);
console.log(`${files.length - bad.length}/${files.length} files parse`);
process.exit(bad.length ? 1 : 0);
