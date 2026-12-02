import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const photoPath = path.join(root, "lib", "resume", "default-resume-photo.dataurl");

const variants = [
  {
    seed: path.join(root, "lib", "resume", "default-resume-seed.en.html"),
    out: path.join(root, "public", "default-resume.json"),
    label: "en",
    layoutId: "two",
  },
  {
    seed: path.join(root, "lib", "resume", "default-resume-seed.zh-CN.html"),
    out: path.join(root, "public", "default-resume.zh-CN.json"),
    label: "zh-CN",
    layoutId: "two",
  },
  {
    seed: path.join(root, "lib", "resume", "default-resume-seed.classic.en.html"),
    out: path.join(root, "public", "default-resume.classic.json"),
    label: "en-classic",
    layoutId: "classic",
  },
  {
    seed: path.join(root, "lib", "resume", "default-resume-seed.classic.zh-CN.html"),
    out: path.join(root, "public", "default-resume.classic.zh-CN.json"),
    label: "zh-CN-classic",
    layoutId: "classic",
  },
];

let photo = "";
if (fs.existsSync(photoPath)) {
  photo = fs.readFileSync(photoPath, "utf8").trim();
}

for (const { seed, out, label, layoutId } of variants) {
  const html = fs.readFileSync(seed, "utf8");
  const data = {
    version: 2,
    savedAt: null,
    html,
    photo,
    layoutId,
  };
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  console.log(`Wrote ${out} (${label}, ${html.length} chars html)`);
}