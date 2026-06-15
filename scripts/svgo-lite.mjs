import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { optimize } from "svgo";

const __dirname = dirname(fileURLToPath(import.meta.url));
const iconsDir = join(__dirname, "../public/assets/icons");

const EXCLUDE = new Set(["match-timer.svg", "match-streak.svg"]);

const plugins = [
  "removeDoctype",
  "removeComments",
  "removeMetadata",
  "removeEditorsNSData",
  "removeEmptyAttrs",
  "removeEmptyContainers",
  {
    name: "cleanupNumericValues",
    params: { floatPrecision: 2 },
  },
  {
    name: "convertPathData",
    params: { floatPrecision: 2 },
  },
];

const files = readdirSync(iconsDir).filter(
  (f) => f.endsWith(".svg") && !EXCLUDE.has(f),
);

console.log(`SVGO-lite: ${files.length} arquivo(s) em public/assets/icons/\n`);

let totalBefore = 0;
let totalAfter = 0;

for (const file of files) {
  const path = join(iconsDir, file);
  const before = readFileSync(path, "utf8");
  const beforeSize = statSync(path).size;
  totalBefore += beforeSize;

  const result = optimize(before, {
    path,
    multipass: false,
    plugins,
  });

  writeFileSync(path, result.data, "utf8");
  const afterSize = Buffer.byteLength(result.data, "utf8");
  totalAfter += afterSize;

  const pct = beforeSize ? Math.round((1 - afterSize / beforeSize) * 100) : 0;
  console.log(`  ${file}: ${beforeSize} → ${afterSize} bytes (${pct >= 0 ? "-" : "+"}${Math.abs(pct)}%)`);
}

console.log(`\nTotal: ${totalBefore} → ${totalAfter} bytes (${Math.round((1 - totalAfter / totalBefore) * 100)}% redução)`);
