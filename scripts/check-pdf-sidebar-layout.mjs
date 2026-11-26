/**
 * Red-capable check: export sidebar bg must use 32% (900px layout), not 794px A4 px width.
 * Run: node scripts/check-pdf-sidebar-layout.mjs
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "lib/resume/export.ts"), "utf8");

const syncFn = src.match(/function syncSidebarBackgroundForExport[\s\S]*?^}/m);
if (!syncFn) {
  console.error("FAIL: syncSidebarBackgroundForExport not found");
  process.exit(1);
}

const body = syncFn[0];
if (/PDF_SIDEBAR_WIDTH_PX|794/.test(body)) {
  console.error("FAIL: syncSidebarBackgroundForExport still uses fixed A4 sidebar width");
  process.exit(1);
}
if (!/width",\s*"32%"/.test(body)) {
  console.error('FAIL: syncSidebarBackgroundForExport must set sidebar bg width to "32%"');
  process.exit(1);
}

const container = 900;
const wrongPx = 794 - Math.round(794 * 0.68);
const correctPx = Math.round(container * 0.32);
if (wrongPx >= correctPx) {
  console.error("FAIL: fixture math broken");
  process.exit(1);
}

console.log(
  `OK: export sidebar uses 32% (${correctPx}px @ ${container}px), not legacy ${wrongPx}px sidebar bg`,
);