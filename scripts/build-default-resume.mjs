import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const seedPath = path.join(root, "lib", "resume", "default-resume-seed.html");
const photoPath = path.join(root, "lib", "resume", "default-resume-photo.dataurl");
const outPath = path.join(root, "public", "default-resume.json");

const html = fs.readFileSync(seedPath, "utf8");
let photo = "";
if (fs.existsSync(photoPath)) {
  photo = fs.readFileSync(photoPath, "utf8").trim();
}
const data = {
  version: 1,
  savedAt: null,
  html,
  photo,
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
console.log(`Wrote ${outPath} (${html.length} chars html)`);