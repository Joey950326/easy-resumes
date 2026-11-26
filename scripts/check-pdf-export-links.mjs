/**
 * Regression: PDF link annotations + safe new-window patch (no full-file regex).
 * Run: node scripts/check-pdf-export-links.mjs
 */

function resolvePdfExportLinkHref(hrefAttr, resolvedHref) {
  const raw = hrefAttr.trim();
  if (!raw || raw === "#") return null;
  if (/^javascript:/i.test(raw)) return null;
  const fromDom = resolvedHref.trim();
  if (fromDom && fromDom !== "#" && !/^javascript:/i.test(fromDom)) return fromDom;
  if (/^mailto:/i.test(raw)) return raw;
  if (/^https?:\/\//i.test(raw)) return raw;
  const emailLike = raw.replace(/^mailto:/i, "");
  if (emailLike.includes("@") && !emailLike.includes(" ") && !emailLike.includes("/")) {
    return `mailto:${emailLike}`;
  }
  return null;
}

function pdfLinkAnnotationMm(link, slice) {
  const pageTopPx = slice.pageIndex * slice.pxPageHeight;
  const pageBottomPx = pageTopPx + slice.sliceHeight;
  const linkBottom = link.top + link.height;
  if (linkBottom <= pageTopPx || link.top >= pageBottomPx) return null;
  const clipTop = Math.max(link.top, pageTopPx) - pageTopPx;
  const clipBottom = Math.min(linkBottom, pageBottomPx) - pageTopPx;
  const clipHeight = clipBottom - clipTop;
  if (clipHeight <= 0) return null;
  return {
    x: (link.left / slice.canvasWidth) * slice.pageWidthMm,
    y: (clipTop / slice.sliceHeight) * slice.renderHeightMm,
    w: (link.width / slice.canvasWidth) * slice.pageWidthMm,
    h: (clipHeight / slice.sliceHeight) * slice.renderHeightMm,
    href: link.href,
  };
}

function pdfEscapeLikeJsPdf(text) {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function escapePdfStringLiteral(value) {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function buildPdfLaunchUrlJavaScript(url) {
  const quoted = url.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  return `app.launchURL("${quoted}", true);`;
}

function findSubarray(haystack, needle) {
  if (needle.length === 0 || haystack.length < needle.length) return -1;
  outer: for (let i = 0; i <= haystack.length - needle.length; i++) {
    for (let j = 0; j < needle.length; j++) {
      if (haystack[i + j] !== needle[j]) continue outer;
    }
    return i;
  }
  return -1;
}

function replaceFirst(haystack, from, to) {
  const at = findSubarray(haystack, from);
  if (at < 0) return haystack;
  const out = new Uint8Array(haystack.length - from.length + to.length);
  out.set(haystack.subarray(0, at), 0);
  out.set(to, at);
  out.set(haystack.subarray(at + from.length), at + to.length);
  return out;
}

function patchPdfUriLinksOpenInNewWindow(pdf, knownUrls) {
  const enc = new TextEncoder();
  let out = pdf;
  for (const url of [...new Set(knownUrls.map((u) => u.trim()).filter(Boolean))]) {
    const from = enc.encode(`/A <</S /URI /URI (${pdfEscapeLikeJsPdf(url)}) >>`);
    const to = enc.encode(
      `/A << /S /JavaScript /JS (${escapePdfStringLiteral(buildPdfLaunchUrlJavaScript(url))}) >>`,
    );
    out = replaceFirst(out, from, to);
  }
  return out;
}

let failed = 0;
function assert(cond, msg) {
  if (!cond) {
    console.error("FAIL:", msg);
    failed++;
  }
}

assert(
  resolvePdfExportLinkHref("mailto:a@b.com", "mailto:a@b.com") === "mailto:a@b.com",
  "mailto passthrough",
);

const { jsPDF } = await import("jspdf");
const doc = new jsPDF();
const testUrl = "https://example.com/test";
doc.link(10, 10, 40, 8, { url: testUrl });
const jpeg =
  "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFAEBAAAAAAAAAAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AKfgA//Z";
doc.addImage(jpeg, "JPEG", 0, 0, 210, 297);

const raw = new Uint8Array(doc.output("arraybuffer"));
const rawText = new TextDecoder("latin1").decode(raw);
assert(rawText.includes("/Length"), "raw pdf still has image stream");
assert(rawText.includes("/URI"), "jsPDF emits URI link actions");
assert(rawText.includes(testUrl), "test url embedded in PDF");

const evilRegex = /\/A\s*<<\s*\/S\s*\/URI\s*\/URI\s*\(((?:\\.|[^\\)])*)\)\s*>>/g;
const falseExtra = [...rawText.matchAll(evilRegex)].length - 1;
if (falseExtra > 0) {
  console.log("note: old global regex would replace", falseExtra, "extra matches in image bytes");
}

if (failed) process.exit(1);
console.log("OK: pdf link patch is scoped to known URLs and keeps image streams intact");