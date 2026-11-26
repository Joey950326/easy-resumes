/**
 * Export must keep jsPDF /URI link actions (browser PDF viewers block /JavaScript).
 * Run: node scripts/check-pdf-export-clickable.mjs
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const exportSrc = readFileSync(join(root, "lib", "resume", "export.ts"), "utf8");

let failed = 0;
function assert(cond, msg) {
  if (!cond) {
    console.error("FAIL:", msg);
    failed++;
  }
}

assert(
  !/patchPdfUriLinksOpenInNewWindow/.test(exportSrc),
  "export.ts must not replace URI links with JavaScript (breaks Chrome/Edge PDF clicks)",
);

const { jsPDF } = await import("jspdf");
const pdf = new jsPDF();
pdf.link(12, 20, 80, 8, { url: "mailto:user@example.com" });
pdf.link(12, 32, 80, 8, { url: "https://github.com/example" });
const text = new TextDecoder("latin1").decode(new Uint8Array(pdf.output("arraybuffer")));

assert(/\/Subtype \/Link/.test(text), "link annotations present");
assert(/\/URI \(mailto:user@example.com\)/.test(text), "mailto URI action");
assert(/\/URI \(https:\/\/github.com\/example\)/.test(text), "https URI action");
assert(!/\/S \/JavaScript/.test(text), "no javascript link actions");

if (failed) process.exit(1);
console.log("OK: PDF export path keeps clickable URI link annotations");