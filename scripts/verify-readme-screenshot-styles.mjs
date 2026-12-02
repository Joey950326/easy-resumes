/**
 * Tight loop: résumé layout CSS + README locale UI strings before screenshots.
 * Usage: node scripts/verify-readme-screenshot-styles.mjs [baseUrl]
 */
import { chromium } from "playwright";

const baseUrl = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");

const PACKS = [
  {
    uiLocale: "en",
    browserLocale: "en-US",
    homeHeadlineNeedle: "Choose a template",
    toolbarNeedle: "Export PDF",
  },
  {
    uiLocale: "zh-CN",
    browserLocale: "zh-CN",
    homeHeadlineNeedle: "选一套模板",
    toolbarNeedle: "导出 PDF",
  },
];

function rgbMatches(hex, rgb) {
  const m = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!m) return false;
  const r = Number(m[1]);
  const g = Number(m[2]);
  const b = Number(m[3]);
  const want = hex.replace("#", "");
  const hr = parseInt(want.slice(0, 2), 16);
  const hg = parseInt(want.slice(2, 4), 16);
  const hb = parseInt(want.slice(4, 6), 16);
  return r === hr && g === hg && b === hb;
}

async function waitResumeReady(page) {
  await page.waitForSelector(".editor-shell-doodle", { timeout: 90_000 });
  await page.waitForFunction(
    () => !document.querySelector(".resume-loading-shell"),
    { timeout: 90_000 },
  );
  await page.waitForSelector("#resume-container #resume", { timeout: 90_000 });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await page.waitForTimeout(300);
}

let failed = false;

function fail(msg) {
  console.error(`FAIL: ${msg}`);
  failed = true;
}

function pass(msg) {
  console.log(`OK: ${msg}`);
}

const browser = await chromium.launch();

for (const pack of PACKS) {
  console.log(`--- locale ${pack.uiLocale} ---`);
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: pack.browserLocale,
  });
  await context.addInitScript((uiLocale) => {
    localStorage.clear();
    localStorage.setItem("uiLocale", uiLocale);
    localStorage.setItem("uiLocaleLegacyMigratedV1", "1");
  }, pack.uiLocale);

  const page = await context.newPage();

  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  const headline = await page.locator(".home-hero h1").innerText();
  if (!headline.includes(pack.homeHeadlineNeedle)) {
    fail(`[${pack.uiLocale}] home headline missing "${pack.homeHeadlineNeedle}" (got: ${headline})`);
  } else {
    pass(`[${pack.uiLocale}] home UI copy`);
  }

  const homeBg = await page.evaluate(() => {
    const el = document.querySelector(".marketing-app.home-shell");
    if (!el) return null;
    return getComputedStyle(el).backgroundImage;
  });
  if (!homeBg || homeBg === "none") {
    fail(`[${pack.uiLocale}] home marketing background missing`);
  } else {
    pass(`[${pack.uiLocale}] home marketing gradient`);
  }

  await page.goto(`${baseUrl}/editor?skin=two`, { waitUntil: "networkidle" });
  await waitResumeReady(page);
  const toolbar = await page.locator(".action-group-doodle").innerText();
  if (!toolbar.includes(pack.toolbarNeedle)) {
    fail(`[${pack.uiLocale}] toolbar missing "${pack.toolbarNeedle}"`);
  } else {
    pass(`[${pack.uiLocale}] editor toolbar copy`);
  }

  const dual = await page.evaluate(() => {
    const resume = document.querySelector("#resume");
    const bg = document.querySelector(".resume-sidebar-bg");
    if (!resume || !bg) return { ok: false };
    const rs = getComputedStyle(resume);
    const bs = getComputedStyle(bg);
    const jobPad = document.querySelector("#resume .job-item");
    return {
      display: rs.display,
      sidebarBg: bs.backgroundColor,
      jobItemPaddingTop: jobPad ? getComputedStyle(jobPad).paddingTop : "0",
      layoutId: resume.getAttribute("data-layout"),
    };
  });
  if (dual.layoutId !== "two") fail(`[${pack.uiLocale}] dual layoutId=${dual.layoutId}`);
  if (dual.display !== "grid") fail(`[${pack.uiLocale}] dual display=${dual.display}`);
  if (!rgbMatches("#2c3e50", dual.sidebarBg)) {
    fail(`[${pack.uiLocale}] sidebar bg=${dual.sidebarBg}`);
  }
  if (parseFloat(dual.jobItemPaddingTop) < 30) {
    fail(`[${pack.uiLocale}] job-item padding-top=${dual.jobItemPaddingTop}`);
  }
  if (!failed) pass(`[${pack.uiLocale}] dual-column layout CSS`);

  await page.goto(`${baseUrl}/editor?skin=classic`, { waitUntil: "networkidle" });
  await waitResumeReady(page);
  const classic = await page.evaluate(() => {
    const resume = document.querySelector("#resume");
    if (!resume) return null;
    const rs = getComputedStyle(resume);
    return {
      layoutId: resume.getAttribute("data-layout"),
      display: rs.display,
      flexDirection: rs.flexDirection,
    };
  });
  if (classic?.layoutId !== "classic") {
    fail(`[${pack.uiLocale}] classic layoutId=${classic?.layoutId}`);
  }
  if (classic?.display !== "flex" || classic?.flexDirection !== "column") {
    fail(`[${pack.uiLocale}] classic flex layout`);
  } else {
    pass(`[${pack.uiLocale}] classic layout CSS`);
  }

  await context.close();
}

await browser.close();

if (failed) process.exit(1);
console.log("All style and locale checks passed.");