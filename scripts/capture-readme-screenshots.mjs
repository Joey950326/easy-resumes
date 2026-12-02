/**
 * Capture README screenshots (real app CSS; English + 中文 UI locales).
 *
 *   npm run dev
 *   node scripts/verify-readme-screenshot-styles.mjs http://localhost:3000
 *   npx --yes -p playwright@1.49.1 node scripts/capture-readme-screenshots.mjs http://localhost:3000
 */
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";

const baseUrl = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const onlyLocale = process.argv[3]; // optional: en | zh-CN

const PACKS = [
  {
    uiLocale: "en",
    browserLocale: "en-US",
    outDir: join(process.cwd(), "docs", "readme"),
    homeHeadlineNeedle: "Choose a template",
    toolbarNeedle: "Export PDF",
  },
  {
    uiLocale: "zh-CN",
    browserLocale: "zh-CN",
    outDir: join(process.cwd(), "docs", "readme", "zh-CN"),
    homeHeadlineNeedle: "选一套模板",
    toolbarNeedle: "导出 PDF",
  },
];

const HIDE_DEV_OVERLAY = `
  nextjs-portal,
  [data-next-badge-root],
  button[aria-label*="Next.js"] {
    display: none !important;
  }
`;

async function waitForStyles(page) {
  await page.waitForSelector(".editor-shell-doodle", {
    state: "visible",
    timeout: 90_000,
  });
  await page.waitForFunction(
    () => !document.querySelector(".resume-loading-shell"),
    { timeout: 90_000 },
  );
  await page.waitForSelector("#resume-container #resume .main-content", {
    state: "visible",
    timeout: 90_000,
  });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await page.waitForFunction(
    () => {
      const resume = document.querySelector("#resume");
      if (!resume) return false;
      const layout = resume.getAttribute("data-layout");
      const display = getComputedStyle(resume).display;
      if (layout === "classic") {
        return display === "flex";
      }
      if (layout !== "two") return false;
      const bg = document.querySelector(".resume-sidebar-bg");
      if (!bg) return false;
      const color = getComputedStyle(bg).backgroundColor;
      return display === "grid" && color.includes("44, 62, 80");
    },
    { timeout: 90_000 },
  );
  await page.waitForTimeout(400);
}

async function assertUiLocale(page, pack) {
  const homeOk = await page.locator(".home-hero h1").innerText();
  if (!homeOk.includes(pack.homeHeadlineNeedle)) {
    throw new Error(
      `Home headline for ${pack.uiLocale} expected "${pack.homeHeadlineNeedle}", got: ${homeOk}`,
    );
  }
}

async function capturePack(pack) {
  await mkdir(pack.outDir, { recursive: true });

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    locale: pack.browserLocale,
    colorScheme: "light",
  });

  await context.addInitScript((uiLocale) => {
    localStorage.clear();
    localStorage.setItem("uiLocale", uiLocale);
    localStorage.setItem("uiLocaleLegacyMigratedV1", "1");
  }, pack.uiLocale);

  const page = await context.newPage();

  async function hideDevChrome() {
    await page.addStyleTag({ content: HIDE_DEV_OVERLAY });
  }

  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await hideDevChrome();
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await page.waitForSelector(".template-card", { timeout: 30_000 });
  await assertUiLocale(page, pack);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: join(pack.outDir, "home.png"),
    fullPage: false,
    animations: "disabled",
  });

  async function captureEditor(path, filename) {
    await page.goto(`${baseUrl}${path}`, { waitUntil: "networkidle" });
    await hideDevChrome();
    await waitForStyles(page);
    const toolbarText = await page.locator(".action-group-doodle").innerText();
    if (!toolbarText.includes(pack.toolbarNeedle)) {
      throw new Error(
        `Toolbar for ${pack.uiLocale} expected "${pack.toolbarNeedle}", got: ${toolbarText.slice(0, 120)}`,
      );
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: join(pack.outDir, filename),
      fullPage: false,
      animations: "disabled",
    });
  }

  await captureEditor("/editor?skin=two", "editor-dual-column.png");
  await captureEditor("/editor?skin=classic", "editor-classic.png");

  await browser.close();
  console.log(`Screenshots [${pack.uiLocale}] → ${pack.outDir}`);
}

const packs = onlyLocale
  ? PACKS.filter((p) => p.uiLocale === onlyLocale)
  : PACKS;

if (packs.length === 0) {
  console.error(`Unknown locale: ${onlyLocale}. Use en or zh-CN.`);
  process.exit(1);
}

for (const pack of packs) {
  await capturePack(pack);
}

console.log(`Done (source: ${baseUrl}).`);