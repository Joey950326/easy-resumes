export type PdfLinkRect = {
  href: string;
  left: number;
  top: number;
  width: number;
  height: number;
};

/** Resolve side-bar/contact anchors to a PDF-safe URI string. */
export function resolvePdfExportLinkHref(hrefAttr: string, resolvedHref: string): string | null {
  const raw = hrefAttr.trim();
  if (!raw || raw === "#") return null;
  if (/^javascript:/i.test(raw)) return null;

  const fromDom = resolvedHref.trim();
  if (fromDom && fromDom !== "#" && !/^javascript:/i.test(fromDom)) {
    return fromDom;
  }

  if (/^mailto:/i.test(raw)) return raw;
  if (/^tel:/i.test(raw)) return raw;
  if (/^https?:\/\//i.test(raw)) return raw;

  const emailLike = raw.replace(/^mailto:/i, "");
  if (emailLike.includes("@") && !emailLike.includes(" ") && !emailLike.includes("/")) {
    return `mailto:${emailLike}`;
  }

  return null;
}

/** Normalize href + drop contenteditable before measuring link boxes for PDF annotations. */
export function prepareExportLinkAnchors(root: HTMLElement): void {
  root.querySelectorAll("a[href]").forEach((node) => {
    if (!(node instanceof HTMLAnchorElement)) return;
    const href = resolvePdfExportLinkHref(node.getAttribute("href") ?? "", node.href);
    if (!href) return;
    node.setAttribute("href", href);
    node.removeAttribute("contenteditable");
  });
}

export function collectPdfLinkRects(root: HTMLElement, scale: number): PdfLinkRect[] {
  const rootRect = root.getBoundingClientRect();
  const out: PdfLinkRect[] = [];

  root.querySelectorAll("a[href]").forEach((node) => {
    if (!(node instanceof HTMLAnchorElement)) return;
    const href = resolvePdfExportLinkHref(node.getAttribute("href") ?? "", node.href);
    if (!href) return;

    const r = node.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;

    out.push({
      href,
      left: (r.left - rootRect.left) * scale,
      top: (r.top - rootRect.top) * scale,
      width: r.width * scale,
      height: r.height * scale,
    });
  });

  return out;
}

export type PdfPageSlice = {
  /** Canvas Y where this page's bitmap starts. */
  pageTopPx: number;
  sliceHeight: number;
  canvasWidth: number;
  pageWidthMm: number;
  renderHeightMm: number;
  /** Legacy uniform paging; used only when pageTopPx is omitted by older callers. */
  pageIndex?: number;
  pxPageHeight?: number;
};

/** Map a canvas-space link rect onto one PDF page slice (mm). */
export function pdfLinkAnnotationMm(
  link: PdfLinkRect,
  slice: PdfPageSlice,
): { x: number; y: number; w: number; h: number; href: string } | null {
  const pageTopPx =
    slice.pageTopPx ??
    (slice.pageIndex != null && slice.pxPageHeight != null
      ? slice.pageIndex * slice.pxPageHeight
      : 0);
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