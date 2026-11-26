/** Wide enough that color emoji are not clipped by html2canvas (22px cut the right edge). */
const ICON_BOX_PX = 32;
const ROW_LINE_PX = 22;
const COL_GAP_PX = 6;

/** html2canvas misaligns flex rows (emoji/SVG + text); pin layout before rasterize. */
export function alignSidebarInfoRowsForExport(root: ParentNode): void {
  const scope = root instanceof Document ? root : root;
  scope
    .querySelectorAll("#resume-container .sidebar .sidebar-info-row")
    .forEach((row) => {
      if (!(row instanceof HTMLElement)) return;

      row.style.setProperty("display", "grid", "important");
      row.style.setProperty("grid-template-columns", `${ICON_BOX_PX}px 1fr`, "important");
      row.style.setProperty("column-gap", `${COL_GAP_PX}px`, "important");
      row.style.setProperty("align-items", "center", "important");

      const icon = row.querySelector(":scope > .sidebar-info-icon");
      const body = row.querySelector(":scope > .sidebar-info-body");

      if (icon instanceof HTMLElement) {
        icon.style.setProperty("display", "flex", "important");
        icon.style.setProperty("align-items", "center", "important");
        icon.style.setProperty("justify-content", "center", "important");
        icon.style.setProperty("width", `${ICON_BOX_PX}px`, "important");
        icon.style.setProperty("height", `${ICON_BOX_PX}px`, "important");
        icon.style.setProperty("overflow", "visible", "important");
        icon.style.setProperty("margin", "0", "important");
        icon.style.setProperty("padding", "0", "important");
        icon.style.setProperty("font-size", "16px", "important");
        icon.style.setProperty("line-height", `${ICON_BOX_PX}px`, "important");
        icon.style.setProperty("text-align", "center", "important");
      }

      if (body instanceof HTMLElement) {
        body.style.setProperty("display", "block", "important");
        body.style.setProperty("line-height", `${ROW_LINE_PX}px`, "important");
        body.style.setProperty("font-size", "14px", "important");
        body.style.setProperty("margin", "0", "important");
        body.style.setProperty("padding", "0", "important");
        body.style.setProperty("align-self", "center", "important");
        body.style.setProperty("min-width", "0", "important");
      }

      const svg = icon?.querySelector("svg.contact-icon");
      if (svg instanceof SVGElement && icon instanceof HTMLElement) {
        icon.dataset.exportSvgIcon = "1";
      }

      if (icon instanceof HTMLElement && icon.querySelector("img")) {
        pinRasterContactIcon(icon);
      } else if (icon instanceof HTMLElement && icon.dataset.exportSvgIcon === "1") {
        icon.style.setProperty("position", "relative", "important");
        icon.style.setProperty("height", `${ROW_LINE_PX}px`, "important");
        icon.style.setProperty("line-height", `${ROW_LINE_PX}px`, "important");
      }

      row.querySelectorAll("a.contact-link").forEach((anchor) => {
        if (!(anchor instanceof HTMLElement)) return;
        anchor.style.setProperty("line-height", `${ROW_LINE_PX}px`, "important");
        anchor.style.setProperty("display", "inline-block", "important");
        anchor.style.setProperty("vertical-align", "middle", "important");
      });
    });
}

const SVG_ICON_PX = 16;
/**
 * html2canvas drops CSS transform, so the status icon is shifted with margin-top.
 * Lucide User's head sits high; 10px lines the glyph up with 14px text in a 22px line.
 */
const EMPLOYMENT_ICON_SHIFT_PX = 10;

export function contactIconPadTop(linePx: number, iconPx: number, opticalNudge = 0): number {
  return Math.max(0, Math.round((linePx - iconPx) / 2) + opticalNudge);
}

function pinRasterContactIcon(icon: HTMLElement): void {
  const isStatus = icon.classList.contains("employment-status-icon");
  const shift = isStatus ? EMPLOYMENT_ICON_SHIFT_PX : 0;
  if (isStatus) {
    const row = icon.closest(".sidebar-info-row");
    if (row instanceof HTMLElement) {
      row.style.setProperty("align-items", "start", "important");
    }
  }
  icon.style.setProperty("display", "block", "important");
  icon.style.setProperty("position", "static", "important");
  icon.style.setProperty("box-sizing", "content-box", "important");
  icon.style.setProperty("width", `${ICON_BOX_PX}px`, "important");
  icon.style.setProperty("height", `${SVG_ICON_PX}px`, "important");
  icon.style.setProperty("padding", "0", "important");
  icon.style.setProperty("margin", "0", "important");
  icon.style.setProperty("line-height", "0", "important");
  icon.style.setProperty("text-align", "center", "important");
  icon.style.setProperty("overflow", "visible", "important");
  icon.style.setProperty("transform", "none", "important");
  const img = icon.querySelector("img");
  if (img instanceof HTMLElement) {
    img.style.cssText = `display:block;width:${SVG_ICON_PX}px;height:${SVG_ICON_PX}px;margin:${shift}px auto 0;padding:0;`;
  }
}

/** html2canvas shifts inline SVG off the text line; bake GitHub / status icons to a centered bitmap. */
export function svgMarkupForCanvas(markup: string, color: string): string {
  const withNs = /xmlns=/.test(markup)
    ? markup
    : markup.replace(/<svg\b/, '<svg xmlns="http://www.w3.org/2000/svg"');
  return withNs
    .replace(/fill="currentColor"/g, `fill="${color}"`)
    .replace(/stroke="currentColor"/g, `stroke="${color}"`);
}

function svgDataUrl(svg: SVGElement): string {
  const color = getComputedStyle(svg).color || "#ecf0f1";
  const markup = svgMarkupForCanvas(new XMLSerializer().serializeToString(svg), color);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("contact icon raster failed"));
    image.src = src;
  });
}

async function svgToPngDataUrl(svg: SVGElement): Promise<string> {
  const image = await loadImage(svgDataUrl(svg));
  const canvas = document.createElement("canvas");
  canvas.width = SVG_ICON_PX * 2;
  canvas.height = SVG_ICON_PX * 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) return svgDataUrl(svg);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/png");
}

export async function rasterizeContactIconsForExport(root: ParentNode): Promise<void> {
  const icons = [...root.querySelectorAll(".sidebar-info-icon[data-export-svg-icon]")];
  await Promise.all(
    icons.map(async (icon) => {
      if (!(icon instanceof HTMLElement)) return;
      const svg = icon.querySelector("svg.contact-icon");
      if (!(svg instanceof SVGElement)) return;
      const doc = icon.ownerDocument;
      const png = await svgToPngDataUrl(svg);
      const img = doc.createElement("img");
      img.alt = "";
      img.src = png;
      img.width = SVG_ICON_PX;
      img.height = SVG_ICON_PX;
      svg.replaceWith(img);
      pinRasterContactIcon(icon);
    }),
  );
}