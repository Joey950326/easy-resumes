import { appAlert } from "@/lib/ui/app-messages";
import {
  collectPdfLinkRects,
  pdfLinkAnnotationMm,
  prepareExportLinkAnchors,
  type PdfLinkRect,
} from "@/lib/resume/pdf-link-annotations";
import { canvasRowIsBlank, choosePageSliceEnds, contentPageSlices } from "@/lib/resume/pdf-page-breaks";
import {
  alignSidebarInfoRowsForExport,
  rasterizeContactIconsForExport,
} from "@/lib/resume/sidebar-info-export";
import { applyPrintLinkPrepare } from "@/lib/resume/print-links";

/** Must match `grid-template-columns: 68% 32%` in resume-document.css. */
export const RESUME_GRID_MAIN_FRACTION = 0.68;
/** 2× is enough for A4 print; 3× + PNG easily pushes multi-page exports past tens of MB. */
const PDF_CANVAS_SCALE = 2;
const PDF_JPEG_QUALITY = 0.92;

export const EDITOR_ONLY_SELECTOR =
  ".add-btn, .add-job-desc-btn, .add-education-btn, .contact-tag-add, .contact-tag-menu, #photoInput, .edit-url-hint, .delete-row-hint, .job-drag-handle, .delete-job-hint, .delete-job-date-hint, .delete-job-header-hint, .delete-job-desc-hint, .delete-skill-group-hint, .delete-education-hint, .delete-photo-hint";

export function stripResumeEditorUI(root: ParentNode | null | undefined): void {
  if (!root || !("querySelectorAll" in root)) return;
  const el = root as ParentNode & Pick<Element, "querySelector" | "querySelectorAll">;
  el.querySelectorAll(EDITOR_ONLY_SELECTOR).forEach((node) => node.remove());
  el.querySelectorAll("[contenteditable]").forEach((node) => {
    node.removeAttribute("contenteditable");
  });
  el.querySelectorAll("[onclick]").forEach((node) => {
    node.removeAttribute("onclick");
  });

  const ph = el.querySelector(".photo-box .placeholder");
  const img = el.querySelector(".photo-box img");
  if (ph && img && img instanceof HTMLImageElement && img.src && img.style.display !== "none") {
    (ph as HTMLElement).style.display = "none";
  } else if (ph) {
    (ph as HTMLElement).style.display = "none";
    ph.textContent = "";
  }

  const photoBox = el.querySelector(".photo-box");
  if (photoBox instanceof HTMLElement) {
    photoBox.style.cursor = "default";
  }
}

export function ensureSidebarBackground(resume: HTMLElement | null): void {
  if (!resume || resume.getAttribute("data-layout") === "classic") return;
  if (resume.querySelector(".resume-sidebar-bg")) return;
  const bg = document.createElement("div");
  bg.className = "resume-sidebar-bg";
  bg.setAttribute("aria-hidden", "true");
  resume.insertBefore(bg, resume.firstChild);
}

export function measureMainContentHeight(main: Element | null): number {
  if (!main) return 0;
  let bottom = 0;
  for (const child of main.children) {
    if (child instanceof HTMLElement && child.classList.contains("add-btn")) continue;
    if (child instanceof HTMLElement) {
      const elBottom = child.offsetTop + child.offsetHeight;
      if (elBottom > bottom) bottom = elBottom;
    }
  }
  const mainEl = main as HTMLElement;
  const pad = 56;
  return Math.max(mainEl.scrollHeight, mainEl.offsetHeight, bottom + pad, 1100);
}

/** Same sidebar height + 32% background as print preview (`applyPrintSidebarHeight`). */
function syncSidebarBackgroundForExport(clonedDoc: Document): void {
  const resume = clonedDoc.getElementById("resume");
  const container = clonedDoc.getElementById("resume-container");
  const main = resume?.querySelector(".main-content") ?? null;
  if (!resume || !main) return;

  if (resume.getAttribute("data-layout") === "classic") {
    const totalH = resolvePrintDocumentHeight(main, resume, container);
    const heightPx = `${totalH}px`;
    resume.style.setProperty("min-height", heightPx, "important");
    resume.style.setProperty("height", "auto", "important");
    if (container) {
      container.style.setProperty("min-height", heightPx, "important");
    }
    return;
  }

  ensureSidebarBackground(resume);
  const bg = resume.querySelector(".resume-sidebar-bg");
  const sidebar = resume.querySelector(".sidebar");

  const totalH = resolvePrintDocumentHeight(main, resume, container);
  const heightPx = `${totalH}px`;
  const pageH = getPrintPageHeightPx(resume, container);
  const singlePage = pageH > 0 && totalH <= pageH + 2;

  resume.style.setProperty("position", "relative", "important");
  resume.style.setProperty("min-height", heightPx, "important");
  resume.style.setProperty("height", "auto", "important");
  if (singlePage) {
    resume.style.setProperty("max-height", heightPx, "important");
    resume.style.setProperty("overflow", "hidden", "important");
  }

  if (container) {
    container.style.setProperty("min-height", heightPx, "important");
    if (singlePage) {
      container.style.setProperty("max-height", heightPx, "important");
      container.style.setProperty("overflow", "hidden", "important");
    }
  }

  if (bg instanceof HTMLElement) {
    bg.style.setProperty("position", "absolute", "important");
    bg.style.setProperty("top", "0", "important");
    bg.style.setProperty("right", "0", "important");
    bg.style.setProperty("bottom", "auto", "important");
    bg.style.setProperty("width", "32%", "important");
    bg.style.setProperty("height", heightPx, "important");
    bg.style.setProperty("min-height", heightPx, "important");
    bg.style.setProperty("background-color", "#2c3e50", "important");
    bg.style.setProperty("z-index", "0", "important");
    bg.style.setProperty("pointer-events", "none", "important");
  }

  if (sidebar instanceof HTMLElement) {
    sidebar.style.setProperty("position", "relative", "important");
    sidebar.style.setProperty("z-index", "1", "important");
    sidebar.style.setProperty("background", "transparent", "important");
    sidebar.style.setProperty("min-height", heightPx, "important");
  }
}

const RESUME_EXPORT_CSS_PATH = "/resume-export.css";

function loadStylesheet(doc: Document, href: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const link = doc.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.onload = () => resolve();
    link.onerror = () => reject(new Error(`无法加载样式：${href}`));
    doc.head.appendChild(link);
  });
}

/** Same DOM + CSS stack as preview dialog, isolated from Tailwind lab/oklch (no editor flash). */
async function mountResumeExportSandbox(clone: HTMLElement): Promise<{
  target: HTMLElement;
  cleanup: () => void;
}> {
  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.setAttribute("title", "");
  iframe.style.cssText =
    "position:fixed;left:-10000px;top:0;width:920px;height:1px;border:0;opacity:0;pointer-events:none;visibility:hidden";
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument;
  if (!doc?.body) {
    iframe.remove();
    throw new Error("无法创建导出环境");
  }

  doc.documentElement.lang = document.documentElement.lang || "en";
  doc.body.style.margin = "0";
  doc.body.style.background = "#fff";

  await loadStylesheet(doc, RESUME_EXPORT_CSS_PATH);

  const wrap = doc.createElement("div");
  wrap.className = "resume-preview-content";
  wrap.style.margin = "0 auto";
  wrap.style.maxWidth = "900px";
  wrap.style.background = "#fff";
  wrap.appendChild(clone);
  doc.body.appendChild(wrap);

  const target = wrap.querySelector("#resume-container");
  if (!(target instanceof HTMLElement)) {
    iframe.remove();
    throw new Error("导出克隆缺少 #resume-container");
  }

  syncSidebarBackgroundForExport(doc);
  alignSidebarInfoRowsForExport(doc);
  await rasterizeContactIconsForExport(doc);

  prepareExportLinkAnchors(target);
  await waitExportLayoutReady(target);
  prepareExportLinkAnchors(target);

  return {
    target,
    cleanup: () => iframe.remove(),
  };
}

async function waitExportLayoutReady(target: HTMLElement): Promise<void> {
  const fontReady = typeof document !== "undefined" ? document.fonts?.ready : undefined;
  if (fontReady) await fontReady.catch(() => undefined);
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
  void target.offsetHeight;
}

function applyExportCloneDocumentLayout(clonedDoc: Document): void {
  syncSidebarBackgroundForExport(clonedDoc);
  alignSidebarInfoRowsForExport(clonedDoc);
  const container = clonedDoc.getElementById("resume-container");
  if (container instanceof HTMLElement) {
    prepareExportLinkAnchors(container);
  }
}

async function rasterizeResumeElement(element: HTMLElement): Promise<HTMLCanvasElement> {
  const html2canvas = (await import("html2canvas")).default;
  const captureWidth = Math.max(element.offsetWidth, element.scrollWidth, 900);
  return html2canvas(element, {
    scale: PDF_CANVAS_SCALE,
    useCORS: true,
    backgroundColor: "#ffffff",
    logging: false,
    scrollX: 0,
    scrollY: 0,
    width: captureWidth,
    windowWidth: captureWidth,
    onclone: (clonedDoc) => {
      applyExportCloneDocumentLayout(clonedDoc);
    },
  });
}

function addPdfLinkAnnotationsForPage(
  pdf: { link: (x: number, y: number, w: number, h: number, options: { url: string }) => void },
  links: PdfLinkRect[],
  canvas: HTMLCanvasElement,
  pageTopPx: number,
  sliceHeight: number,
  pageWidthMm: number,
  renderHeightMm: number,
): void {
  const slice = {
    pageTopPx,
    sliceHeight,
    canvasWidth: canvas.width,
    pageWidthMm,
    renderHeightMm,
  };

  for (const link of links) {
    const anno = pdfLinkAnnotationMm(link, slice);
    if (!anno) continue;
    pdf.link(anno.x, anno.y, anno.w, anno.h, { url: anno.href });
  }
}

async function saveCanvasAsPdf(
  canvas: HTMLCanvasElement,
  filename: string,
  links: PdfLinkRect[],
): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const pxFullHeight = canvas.height;
  const pxPageHeight = Math.floor(canvas.width * (pageHeight / pageWidth));
  const sample = canvas.getContext("2d")?.getImageData(0, 0, canvas.width, canvas.height);
  const isBlankRow = sample
    ? (y: number) => canvasRowIsBlank(sample.data, canvas.width, y)
    : () => false;
  const pageEnds = choosePageSliceEnds(pxFullHeight, pxPageHeight, isBlankRow);
  const contentRowCount = (start: number, end: number) => {
    let count = 0;
    for (let y = start; y < end; y++) {
      if (!isBlankRow(y)) count++;
      if (count >= 12) break;
    }
    return count;
  };
  const slices = contentPageSlices(pageEnds, contentRowCount);

  let emitted = 0;
  for (const { start: pageTopPx, end: pageEnd } of slices) {
    const sliceHeight = pageEnd - pageTopPx;
    if (sliceHeight <= 0) continue;
    const pageCanvas = document.createElement("canvas");
    pageCanvas.width = canvas.width;
    pageCanvas.height = sliceHeight;
    const ctx = pageCanvas.getContext("2d");
    if (!ctx) break;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
    ctx.drawImage(
      canvas,
      0,
      pageTopPx,
      canvas.width,
      sliceHeight,
      0,
      0,
      canvas.width,
      sliceHeight,
    );
    const imgData = pageCanvas.toDataURL("image/jpeg", PDF_JPEG_QUALITY);
    if (emitted > 0) pdf.addPage();
    const renderHeight = (sliceHeight * pageWidth) / canvas.width;
    pdf.addImage(imgData, "JPEG", 0, 0, pageWidth, renderHeight);
    if (renderHeight < pageHeight - 0.5) {
      const sidebarX = pageWidth * RESUME_GRID_MAIN_FRACTION;
      pdf.setFillColor(44, 62, 80);
      pdf.rect(sidebarX, renderHeight, pageWidth - sidebarX, pageHeight - renderHeight, "F");
    }
    addPdfLinkAnnotationsForPage(
      pdf,
      links,
      canvas,
      pageTopPx,
      sliceHeight,
      pageWidth,
      renderHeight,
    );
    emitted++;
  }

  const bytes = new Uint8Array(pdf.output("arraybuffer"));
  downloadPdfBytes(bytes, filename);
}

function downloadPdfBytes(bytes: Uint8Array, filename: string): void {
  const blob = new Blob([Uint8Array.from(bytes)], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function isSidebarPixel(pixel: Uint8ClampedArray): boolean {
  return (
    pixel[3] > 200 &&
    pixel[0] < 90 &&
    pixel[1] < 110 &&
    pixel[2] > pixel[0] &&
    pixel[2] < 140
  );
}

function readPixel(ctx: CanvasRenderingContext2D, x: number, y: number): Uint8ClampedArray {
  return ctx.getImageData(x, y, 1, 1).data;
}

function isMainContentPixel(pixel: Uint8ClampedArray): boolean {
  if (pixel[3] < 16) return false;
  return pixel[0] < 248 || pixel[1] < 248 || pixel[2] < 248;
}

function findMainContentBottom(
  ctx: CanvasRenderingContext2D,
  sidebarLeft: number,
  height: number
): number {
  const xs = [
    Math.round(sidebarLeft * 0.2),
    Math.round(sidebarLeft * 0.45),
    Math.max(12, sidebarLeft - 48),
  ].filter((x, i, arr) => x > 8 && x < sidebarLeft - 8 && arr.indexOf(x) === i);
  if (!xs.length) xs.push(Math.max(12, Math.floor(sidebarLeft / 2)));

  for (let y = height - 1; y >= 0; y -= 2) {
    for (const x of xs) {
      if (isMainContentPixel(readPixel(ctx, x, y))) {
        return y;
      }
    }
  }
  return -1;
}

function findSidebarColumn(
  ctx: CanvasRenderingContext2D,
  width: number,
  contentHeight: number
): { left: number; bottom: number; color: Uint8ClampedArray } {
  const y = Math.max(0, Math.min(contentHeight - 1, 120));
  let left = -1;
  for (let x = Math.floor(width * 0.45); x < width; x++) {
    if (isSidebarPixel(readPixel(ctx, x, y))) {
      left = x;
      break;
    }
  }
  if (left < 0) left = Math.round(width * RESUME_GRID_MAIN_FRACTION);

  const probeX = Math.min(width - 4, left + 24);
  let bottom = -1;
  for (let row = contentHeight - 1; row >= 0; row--) {
    if (isSidebarPixel(readPixel(ctx, probeX, row))) {
      bottom = row;
      break;
    }
  }
  const color = readPixel(ctx, probeX, Math.min(y, contentHeight - 1));
  return { left, bottom, color };
}

function resolvePdfCanvasHeight(
  canvas: HTMLCanvasElement,
  mainBottom: number,
  pageCanvasHeight: number
): number {
  const tailPad = Math.round(pageCanvasHeight * 0.03);
  if (mainBottom < 0) {
    return Math.min(canvas.height, pageCanvasHeight);
  }
  if (mainBottom + tailPad < pageCanvasHeight) {
    return pageCanvasHeight;
  }
  const pages = Math.ceil((mainBottom + tailPad) / pageCanvasHeight);
  return pages * pageCanvasHeight;
}

function extendSidebarCanvas(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const pageCanvasHeight = Math.max(1, Math.floor((canvas.width * 297) / 210));

  const probe = document.createElement("canvas");
  probe.width = canvas.width;
  probe.height = canvas.height;
  const probeCtx = probe.getContext("2d");
  if (!probeCtx) return canvas;
  probeCtx.drawImage(canvas, 0, 0);
  const left = Math.round(canvas.width * RESUME_GRID_MAIN_FRACTION);
  const column = findSidebarColumn(probeCtx, canvas.width, canvas.height);
  const mainBottom = findMainContentBottom(probeCtx, left, canvas.height);
  const fullHeight = resolvePdfCanvasHeight(canvas, mainBottom, pageCanvasHeight);
  const sourceHeight = Math.min(canvas.height, fullHeight);

  if (Math.abs(fullHeight - canvas.height) <= 2) {
    return canvas;
  }

  const out = document.createElement("canvas");
  out.width = canvas.width;
  out.height = fullHeight;
  const ctx = out.getContext("2d");
  if (!ctx) return canvas;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, out.width, out.height);

  ctx.fillStyle = column.color
    ? `rgb(${column.color[0]},${column.color[1]},${column.color[2]})`
    : "#2C3E50";
  ctx.fillRect(left, 0, out.width - left, fullHeight);

  ctx.drawImage(canvas, 0, 0, left, sourceHeight, 0, 0, left, sourceHeight);
  const contentBottom = column.bottom >= 0 ? Math.max(0, column.bottom - 6) : sourceHeight;
  const sidebarSrcH = Math.min(sourceHeight, contentBottom);
  if (sidebarSrcH > 0) {
    ctx.drawImage(
      canvas,
      left,
      0,
      canvas.width - left,
      sidebarSrcH,
      left,
      0,
      canvas.width - left,
      sidebarSrcH
    );
  }
  return out;
}

function getPrintPageHeightPx(resume: HTMLElement | null, container: HTMLElement | null): number {
  const w = (resume && resume.offsetWidth) || (container && container.offsetWidth) || 0;
  return w > 0 ? Math.ceil((w * 297) / 210) : 0;
}

function resolvePrintDocumentHeight(
  main: Element | null,
  resume: HTMLElement,
  container: HTMLElement | null
): number {
  const contentH = measureMainContentHeight(main);
  const pageH = getPrintPageHeightPx(resume, container);
  const flowH = Math.max(contentH || 0, resume.scrollHeight, resume.offsetHeight);
  if (pageH <= 0) return flowH;
  const tailPad = Math.round(pageH * 0.03);
  const contentBottom = contentH > 0 ? contentH : flowH;
  if (contentBottom + tailPad < pageH) return pageH;
  return flowH;
}

export function applyPrintSidebarHeight(): (() => void) | null {
  const resume = document.getElementById("resume");
  const container = document.getElementById("resume-container");
  const main = resume?.querySelector(".main-content") ?? null;
  if (!resume) return null;

  ensureSidebarBackground(resume);
  const bg = resume.querySelector(".resume-sidebar-bg");
  const nodes = [resume, container, bg].filter(Boolean) as HTMLElement[];
  const snapshot = nodes.map((el) => ({ el, style: el.getAttribute("style") }));

  const totalH = resolvePrintDocumentHeight(main, resume, container);
  const px = `${totalH}px`;

  const pageH = getPrintPageHeightPx(resume, container);
  const singlePage = pageH > 0 && totalH <= pageH + 2;

  resume.style.minHeight = px;
  resume.style.height = "auto";
  if (singlePage) {
    resume.style.maxHeight = px;
    resume.style.overflow = "hidden";
  } else {
    resume.style.removeProperty("max-height");
    resume.style.removeProperty("overflow");
  }
  if (container) {
    container.style.minHeight = px;
    if (singlePage) {
      container.style.maxHeight = px;
      container.style.overflow = "hidden";
    } else {
      container.style.removeProperty("max-height");
      container.style.removeProperty("overflow");
    }
  }
  if (bg instanceof HTMLElement) {
    bg.style.position = "absolute";
    bg.style.top = "0";
    bg.style.right = "0";
    bg.style.bottom = "auto";
    bg.style.width = "32%";
    bg.style.height = px;
    bg.style.minHeight = px;
  }

  return function restorePrintLayout() {
    snapshot.forEach(({ el, style }) => {
      if (style == null) el.removeAttribute("style");
      else el.setAttribute("style", style);
    });
  };
}

let printLayoutRestore: (() => void) | null = null;
let printLinksRestore: (() => void) | null = null;

function restorePrintSession(): void {
  printLinksRestore?.();
  printLinksRestore = null;
  if (printLayoutRestore) {
    printLayoutRestore();
    printLayoutRestore = null;
  }
}

export function printResume(): void {
  restorePrintSession();
  printLayoutRestore = applyPrintSidebarHeight();
  printLinksRestore = applyPrintLinkPrepare();
  window.print();
}

export function onBeforePrint(): void {
  if (!printLayoutRestore) printLayoutRestore = applyPrintSidebarHeight();
  if (!printLinksRestore) printLinksRestore = applyPrintLinkPrepare();
}

export function onAfterPrint(): void {
  restorePrintSession();
}

/** html2pdf / html2canvas / Radix can leave the page unclickable after a failed export. */
export function releaseExportUiLock(): void {
  document.body.style.removeProperty("pointer-events");
  document.body.style.removeProperty("overflow");
  document.body.style.removeProperty("padding-right");
  document.documentElement.style.removeProperty("pointer-events");
  document.querySelectorAll("iframe.html2canvas-container").forEach((el) => el.remove());
}

export function cloneResumeForPreview(): HTMLElement | null {
  const container = document.getElementById("resume-container");
  const resume = document.getElementById("resume");
  if (!container || !resume?.innerHTML.trim()) return null;
  const clone = container.cloneNode(true) as HTMLElement;
  stripResumeEditorUI(clone);
  const clonedResume = clone.querySelector("#resume") as HTMLElement | null;
  ensureSidebarBackground(clonedResume);
  return clone;
}

export async function exportResumePdf(): Promise<void> {
  const clone = cloneResumeForPreview();
  if (!clone) {
    await appAlert("暂无简历内容，请等待模板加载完成后再导出。", { title: "导出 PDF" });
    return;
  }

  let cleanupSandbox: (() => void) | null = null;

  try {
    const { target, cleanup } = await mountResumeExportSandbox(clone);
    cleanupSandbox = cleanup;

    const links = collectPdfLinkRects(target, PDF_CANVAS_SCALE);
    const canvas = extendSidebarCanvas(await rasterizeResumeElement(target));
    await saveCanvasAsPdf(canvas, "我的简历.pdf", links);
  } catch (err) {
    console.error("[resume-pdf-export]", err);
    const detail = err instanceof Error ? err.message : String(err);
    const userMessage = /unsupported color function/i.test(detail)
      ? "PDF 渲染库不支持当前主题颜色格式。请执行 npm run build:resume-export-css 后刷新重试。"
      : /resume-export\.css|无法加载样式/i.test(detail)
        ? "缺少导出样式文件，请在项目根目录运行 npm run build:resume-export-css。"
        : /canvas|tainted|area|memory|dataurl/i.test(detail)
          ? "导出失败，内容或图片过大，请缩小头像后重试。"
          : `导出失败：${detail}`;
    await appAlert(userMessage, { title: "导出 PDF" });
  } finally {
    cleanupSandbox?.();
    releaseExportUiLock();
  }
}