import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, "components", "resume", "resume-document.css");
const classicSource = path.join(root, "components", "resume", "resume-document-classic.css");
const out = path.join(root, "public", "resume-export.css");

const banner = `/* Generated from components/resume/resume-document.css (+ classic) — PDF/preview sandbox (no Tailwind lab/oklch). */\n`;
const css = fs.readFileSync(source, "utf8");
const classicCss = fs.existsSync(classicSource)
  ? `\n${fs.readFileSync(classicSource, "utf8")}`
  : "";
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, banner + css + classicCss, "utf8");
console.log(`Wrote ${out} (${css.length + classicCss.length} bytes)`);