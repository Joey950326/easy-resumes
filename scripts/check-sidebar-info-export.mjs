/**
 * Run: node scripts/check-sidebar-info-export.mjs
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const exportTs = readFileSync(join(root, "lib", "resume", "export.ts"), "utf8");
const css = readFileSync(join(root, "components", "resume", "resume-document.css"), "utf8");

let failed = 0;
function assert(cond, msg) {
  if (!cond) failed++, console.error("FAIL:", msg);
}

assert(/alignSidebarInfoRowsForExport/.test(exportTs), "export calls alignSidebarInfoRowsForExport");
assert(!/alignEmploymentStatusForExport/.test(exportTs), "legacy employment-only hook removed");
assert(/\.sidebar \.sidebar-info-row[\s\S]*grid-template-columns:\s*32px 1fr/.test(css), "sidebar rows use 32px icon grid so emoji are not clipped");
assert(/rasterizeContactIconsForExport/.test(exportTs), "export rasterizes SVG contact icons before html2canvas");

const { svgMarkupForCanvas } = await import("../lib/resume/sidebar-info-export.ts");
const baked = svgMarkupForCanvas(
  '<svg stroke="currentColor"><path fill="currentColor" d="M0 0"/></svg>',
  "#ecf0f1",
);
assert(baked.includes('fill="#ecf0f1"'), "SVG fill currentColor is baked");
assert(baked.includes('stroke="#ecf0f1"'), "Lucide stroke currentColor is baked");
assert(!baked.includes("currentColor"), "no unresolved currentColor");

const { contactIconPadTop } = await import("../lib/resume/sidebar-info-export.ts");
assert(contactIconPadTop(22, 16, 0) === 3, "svg icon is centered in the 22px text line");
assert(contactIconPadTop(22, 16, 2) === 5, "employment icon is nudged down to match the glyph center");

if (failed) process.exit(1);
console.log("OK: sidebar info rows aligned for PDF export");