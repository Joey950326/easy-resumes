import fs from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/check-resume-storage-size.mjs <resume.json>");
  process.exit(1);
}

const raw = fs.readFileSync(file, "utf8");
const obj = JSON.parse(raw);

/** Keep in sync with stripEmbeddedPhotoDataUrl in lib/resume/snapshot.ts */
function stripEmbeddedPhotoDataUrl(html) {
  if (!html.includes("data:image")) return html;
  return html
    .replace(
      /(<img\b[^>]*\bid=["']photoImg["'][^>]*\bsrc=)["']data:[^"']+["']/gi,
      '$1""',
    )
    .replace(
      /(<img\b[^>]*\bsrc=)["']data:[^"']+["']([^>]*\bid=["']photoImg["'])/gi,
      '$1""$2',
    );
}

const CHROME_LOCAL_STORAGE_BUDGET = 5 * 1024 * 1024;

const asSavedToday = JSON.stringify(obj, null, 2);
const normalized = {
  ...obj,
  html: stripEmbeddedPhotoDataUrl(obj.html ?? ""),
};
const normalizedCompact = JSON.stringify(normalized);
const normalizedPretty = JSON.stringify(normalized, null, 2);

console.log("file_bytes", raw.length);
console.log("as_saved_today_bytes", asSavedToday.length);
console.log("normalized_compact_bytes", normalizedCompact.length);
console.log("normalized_pretty_bytes", normalizedPretty.length);
console.log("exceeds_5mb_as_saved", asSavedToday.length > CHROME_LOCAL_STORAGE_BUDGET);
console.log("exceeds_5mb_normalized_compact", normalizedCompact.length > CHROME_LOCAL_STORAGE_BUDGET);
console.log("exceeds_5mb_normalized_pretty", normalizedPretty.length > CHROME_LOCAL_STORAGE_BUDGET);