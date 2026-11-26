/** Escape as jsPDF `pdfEscape` for typical ASCII URLs (mailto / https). */
export function pdfEscapeLikeJsPdf(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

export function escapePdfStringLiteral(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

/** Adobe-compatible: open external URL in a new frame/window when the viewer runs PDF JavaScript. */
export function buildPdfLaunchUrlJavaScript(url: string): string {
  const quoted = url.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  return `app.launchURL("${quoted}", true);`;
}

function findSubarray(haystack: Uint8Array, needle: Uint8Array): number {
  if (needle.length === 0 || haystack.length < needle.length) return -1;
  outer: for (let i = 0; i <= haystack.length - needle.length; i++) {
    for (let j = 0; j < needle.length; j++) {
      if (haystack[i + j] !== needle[j]) continue outer;
    }
    return i;
  }
  return -1;
}

function replaceFirst(haystack: Uint8Array, from: Uint8Array, to: Uint8Array): Uint8Array {
  const at = findSubarray(haystack, from);
  if (at < 0) return haystack;
  const out = new Uint8Array(haystack.length - from.length + to.length);
  out.set(haystack.subarray(0, at), 0);
  out.set(to, at);
  out.set(haystack.subarray(at + from.length), at + to.length);
  return out;
}

const enc = new TextEncoder();

/**
 * Replace only jsPDF URI actions for known resume link targets.
 * Avoids scanning/replacing inside embedded JPEG streams (full-file regex broke exports).
 */
export function patchPdfUriLinksOpenInNewWindow(pdf: Uint8Array, knownUrls: string[]): Uint8Array {
  let out = pdf;
  const unique = [...new Set(knownUrls.map((u) => u.trim()).filter(Boolean))];

  for (const url of unique) {
    const from = enc.encode(`/A <</S /URI /URI (${pdfEscapeLikeJsPdf(url)}) >>`);
    const to = enc.encode(
      `/A << /S /JavaScript /JS (${escapePdfStringLiteral(buildPdfLaunchUrlJavaScript(url))}) >>`,
    );
    out = replaceFirst(out, from, to);
  }

  return out;
}