import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const alertDialog = readFileSync(join(root, "components/ui/alert-dialog.tsx"), "utf8");

assert.match(alertDialog, /alert-dialog-overlay[\s\S]*z-\[10000\]/);
assert.match(alertDialog, /alert-dialog-content[\s\S]*z-\[10001\]/);

console.log("ok: app alert dialog layer z-index contract");