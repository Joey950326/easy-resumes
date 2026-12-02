/**
 * Import a Resume snapshot JSON into default-resume-seed.html + public/default-resume.json
 * Usage: node scripts/import-snapshot-to-default-resume.mjs <path-to-snapshot.json>
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const snapshotPath = process.argv[2];
if (!snapshotPath) {
  console.error("Usage: node scripts/import-snapshot-to-default-resume.mjs <snapshot.json>");
  process.exit(1);
}

const snapshot = JSON.parse(fs.readFileSync(snapshotPath, "utf8"));
if (!snapshot?.html?.trim()) {
  console.error("Snapshot missing html");
  process.exit(1);
}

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

function cleanHtmlForSeed(html) {
  let out = stripEmbeddedPhotoDataUrl(html);
  out = out.replace(/\s*data-[a-zA-Z]+-bound="1"/g, "");
  out = out.replace(/\s*data-job-desc-wrap-bound="1"/g, "");
  out = out.replace(/\s*data-inline-url-bound="1"/g, "");
  out = out.replace(/\s*data-status-bound="1"/g, "");
  out = out.replace(/\s*spellcheck="false"/g, "");
  out = out.replace(/\s*style=""/g, "");
  out = out.replace(
    /<img\b[^>]*\bid=["']photoImg["'][^>]*>/gi,
    '<img id="photoImg" src="" alt="" style="display:none;">',
  );
  out = out.replace(
    /<div class="placeholder" id="photoPlaceholder"[^>]*>/gi,
    '<div class="placeholder" id="photoPlaceholder">',
  );
  out = out.replace(/class="photo-box-wrap has-photo"/g, 'class="photo-box-wrap"');
  out = out.replace(/class="photo-box has-photo"/g, 'class="photo-box"');
  return out.trimStart();
}

const html = cleanHtmlForSeed(snapshot.html);
const photo =
  typeof snapshot.photo === "string" && snapshot.photo.startsWith("data:")
    ? snapshot.photo
    : "";

const seedPath = path.join(root, "lib", "resume", "default-resume-seed.html");
const photoPath = path.join(root, "lib", "resume", "default-resume-photo.dataurl");
const outPath = path.join(root, "public", "default-resume.json");

fs.writeFileSync(seedPath, `${html}\n`, "utf8");
if (photo) {
  fs.writeFileSync(photoPath, photo, "utf8");
} else if (fs.existsSync(photoPath)) {
  fs.unlinkSync(photoPath);
}

fs.writeFileSync(
  outPath,
  `${JSON.stringify(
    {
      version: snapshot.version ?? 1,
      savedAt: null,
      html,
      photo,
    },
    null,
    2,
  )}\n`,
  "utf8",
);

console.log(`Wrote ${seedPath} (${html.length} chars html)`);
console.log(`Wrote ${outPath} (photo ${photo.length} chars)`);