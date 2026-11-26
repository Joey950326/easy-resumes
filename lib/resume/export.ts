import { appAlert } from "@/lib/ui/app-messages";

/** A4 printable width (~96dpi), aligned with 68% / 32% columns for html2canvas. */
const PDF_PAGE_WIDTH_PX = 794;
const PDF_MAIN_WIDTH_PX = Math.round(PDF_PAGE_WIDTH_PX * 0.68);
const PDF_SIDEBAR_WIDTH_PX = PDF_PAGE_WIDTH_PX - PDF_MAIN_WIDTH_PX;
const PDF_CANVAS_SCALE = 2;

export const EDITOR_ONLY_SELECTOR =
  ".add-btn, .add-job-desc-btn, .contact-tag-add, .contact-tag-menu, #photoInput, .edit-url-hint, .delete-row-hint, .delete-job-hint, .delete-job-desc-hint, .delete-skill-group-hint";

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
  if (!resume || resume.querySelector(".resume-sidebar-bg")) return;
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

function syncSidebarBackgroundForExport(clonedDoc: Document, totalHeight: number): void {
  const resume = clonedDoc.getElementById("resume");
  const main = clonedDoc.querySelector(".main-content");
  if (!resume || !main) return;

  ensureSidebarBackground(resume);
  const bg = resume.querySelector(".resume-sidebar-bg");
  const sidebar = resume.querySelector(".sidebar");
  let height = totalHeight;
  if (!height || height < 100) {
    height = measureMainContentHeight(main);
  }

  const heightPx = `${height}px`;
  const container = clonedDoc.getElementById("resume-container");

  if (container) {
    container.style.setProperty("height", heightPx, "important");
    container.style.setProperty("min-height", heightPx, "important");
    container.style.setProperty("overflow", "hidden", "important");
  }

  resume.style.setProperty("position", "relative", "important");
  resume.style.setProperty("height", heightPx, "important");
  resume.style.setProperty("min-height", heightPx, "important");

  if (bg instanceof HTMLElement) {
    bg.style.setProperty("position", "absolute", "important");
    bg.style.setProperty("top", "0", "important");
    bg.style.setProperty("right", "0", "important");
    bg.style.setProperty("bottom", "auto", "important");
    bg.style.setProperty("left", "auto", "important");
    bg.style.setProperty("width", `${PDF_SIDEBAR_WIDTH_PX}px`, "important");
    bg.style.setProperty("height", heightPx, "important");
    bg.style.setProperty("background-color", "#2C3E50", "important");
    bg.style.setProperty("z-index", "0", "important");
    bg.style.setProperty("pointer-events", "none", "important");
  }

  if (sidebar instanceof HTMLElement) {
    sidebar.style.setProperty("position", "relative", "important");
    sidebar.style.setProperty("z-index", "1", "important");
    sidebar.style.setProperty("background", "transparent", "important");
    sidebar.style.setProperty("min-height", heightPx, "important");
    sidebar.style.setProperty("height", heightPx, "important");
  }
}

function injectResumeExportStyles(clonedDoc: Document): void {
  const style = clonedDoc.createElement("style");
  style.textContent = `
    html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; color-scheme: light; }
    .resume-editor-chrome, [data-slot="dialog-overlay"], [data-slot="dialog-content"], [data-slot="alert-dialog-overlay"], [data-slot="alert-dialog-content"] { display: none !important; }
    #resume-container {
      margin: 0 !important;
      padding: 0 !important;
      max-width: none !important;
      width: ${PDF_PAGE_WIDTH_PX}px !important;
      box-shadow: none !important;
      background: #fff !important;
      overflow: hidden !important;
    }
    #resume, .resume {
      position: relative !important;
      display: grid !important;
      grid-template-columns: ${PDF_MAIN_WIDTH_PX}px ${PDF_SIDEBAR_WIDTH_PX}px !important;
      align-items: stretch !important;
      width: ${PDF_PAGE_WIDTH_PX}px !important;
      margin: 0 !important;
      padding: 0 !important;
      background: #fff !important;
      overflow: hidden !important;
      box-sizing: border-box !important;
    }
    .resume-sidebar-bg {
      position: absolute !important;
      top: 0 !important;
      right: 0 !important;
      width: ${PDF_SIDEBAR_WIDTH_PX}px !important;
      background-color: #2C3E50 !important;
      z-index: 0 !important;
      pointer-events: none !important;
    }
    .main-content {
      grid-column: 1 !important;
      grid-row: 1 !important;
      width: auto !important;
      max-width: none !important;
      min-width: 0 !important;
      box-sizing: border-box !important;
      background: #fff !important;
      color: #333 !important;
    }
    .sidebar {
      position: relative !important;
      z-index: 1 !important;
      grid-column: 2 !important;
      grid-row: 1 !important;
      align-self: stretch !important;
      width: auto !important;
      max-width: none !important;
      box-sizing: border-box !important;
      background: transparent !important;
      color: #fff !important;
    }
    .add-btn, .contact-tag-add, .contact-tag-menu, #photoInput,
    .edit-url-hint, .delete-row-hint, .delete-job-hint, .delete-job-desc-hint, .delete-skill-group-hint, .add-job-desc-btn, .photo-box .placeholder { display: none !important; }
    .photo-box { cursor: default !important; border-color: transparent !important; }
    [contenteditable] { outline: none !important; }
  `;
  clonedDoc.head.appendChild(style);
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
  if (left < 0) left = Math.round((width * PDF_MAIN_WIDTH_PX) / PDF_PAGE_WIDTH_PX);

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
  const column = findSidebarColumn(probeCtx, canvas.width, canvas.height);
  const left = Math.max(0, column.left);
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

export function printResume(): void {
  if (printLayoutRestore) printLayoutRestore();
  printLayoutRestore = applyPrintSidebarHeight();
  window.print();
}

export function onBeforePrint(): void {
  if (!printLayoutRestore) printLayoutRestore = applyPrintSidebarHeight();
}

export function onAfterPrint(): void {
  if (printLayoutRestore) {
    printLayoutRestore();
    printLayoutRestore = null;
  }
}

export function cloneResumeForPreview(): HTMLElement | null {
  const container = document.getElementById("resume-container");
  if (!container) return null;
  const clone = container.cloneNode(true) as HTMLElement;
  stripResumeEditorUI(clone);
  return clone;
}

export async function exportResumePdf(): Promise<void> {
  const element = document.getElementById("resume-container");
  const resume = document.getElementById("resume");
  const main = resume?.querySelector(".main-content") ?? null;
  if (!element || !resume) return;

  const { default: html2pdf } = await import("html2pdf.js");

  const contentHeight = measureMainContentHeight(main);

  const opt = {
    margin: 0,
    filename: "我的简历.pdf",
    image: { type: "jpeg", quality: 0.95 },
    html2canvas: {
      scale: PDF_CANVAS_SCALE,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
      scrollX: 0,
      scrollY: -window.scrollY,
      onclone: (clonedDoc: Document) => {
        injectResumeExportStyles(clonedDoc);
        clonedDoc.querySelectorAll(EDITOR_ONLY_SELECTOR).forEach((el) => el.remove());
        const container = clonedDoc.getElementById("resume-container");
        if (container) stripResumeEditorUI(container);
        syncSidebarBackgroundForExport(clonedDoc, contentHeight);
      },
    },
    jsPDF: { unit: "mm", format: "a4", orientation: "portrait" as const },
  };

  const worker = html2pdf().set(opt).from(element).toCanvas();
  worker
    .get("canvas")
    .then((canvas: HTMLCanvasElement) => {
      worker.prop.canvas = extendSidebarCanvas(canvas);
      return worker.save();
    })
    .catch(() => {
      void appAlert("导出失败，请重试", { title: "导出 PDF" });
    });
}