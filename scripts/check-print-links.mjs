/**
 * Run: node scripts/check-print-links.mjs
 */

function normalizePrintLinkHref(anchor) {
  let href = (anchor.getAttribute("href") || "").trim();
  const text = (anchor.textContent || "").trim();

  if (anchor.dataset?.urlEditing === "1") {
    const draft = text || href;
    if (draft) href = draft;
  }

  if (anchor.dataset?.type === "email") {
    const email = (text || href.replace(/^mailto:/i, "")).trim();
    if (email.includes("@")) {
      href = `mailto:${email.replace(/^mailto:/i, "")}`;
    }
  } else if (!href && text) {
    href = text;
  }

  if (!href || href === "#" || /^javascript:/i.test(href)) return null;
  if (
    anchor.dataset?.type !== "email" &&
    !/^https?:\/\//i.test(href) &&
    !/^mailto:/i.test(href)
  ) {
    href = `https://${href}`;
  }
  return href;
}

let failed = 0;
function assert(cond, msg) {
  if (!cond) {
    console.error("FAIL:", msg);
    failed++;
  }
}

const email = { getAttribute: (k) => (k === "href" ? "mailto:a@b.com" : null), textContent: "a@b.com", dataset: { type: "email" } };
assert(normalizePrintLinkHref(email) === "mailto:a@b.com", "email mailto");

const site = { getAttribute: () => "github.com", textContent: "GitHub", dataset: {} };
assert(normalizePrintLinkHref(site) === "https://github.com", "bare host https");

const bad = { getAttribute: () => "javascript:alert(1)", textContent: "x", dataset: {} };
assert(normalizePrintLinkHref(bad) === null, "block javascript");

if (failed) process.exit(1);
console.log("OK: print link href normalization");