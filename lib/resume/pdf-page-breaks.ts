/**
 * Pick page-end Y positions (exclusive) so slices stay within `maxPageHeight`
 * and prefer breaking on blank rows (gaps between text) instead of mid-glyph.
 */
export function choosePageSliceEnds(
  totalHeight: number,
  maxPageHeight: number,
  isBlankRow: (y: number) => boolean,
): number[] {
  if (totalHeight <= 0) return [];
  if (maxPageHeight <= 0 || totalHeight <= maxPageHeight) return [totalHeight];

  const minFill = Math.max(1, Math.floor(maxPageHeight * 0.62));
  const minGap = 4;
  const ends: number[] = [];
  let start = 0;

  while (start < totalHeight) {
    const hard = Math.min(totalHeight, start + maxPageHeight);
    if (hard >= totalHeight) {
      ends.push(totalHeight);
      break;
    }

    let bestEnd = hard;
    let run = 0;
    const searchFloor = Math.min(hard - 1, Math.max(start + minFill, start + 1));
    for (let y = hard - 1; y >= searchFloor; y--) {
      if (isBlankRow(y)) {
        run++;
        continue;
      }
      if (run >= minGap) {
        bestEnd = y + 1 + Math.floor(run / 2);
        break;
      }
      run = 0;
    }

    if (bestEnd === hard && run >= minGap) {
      bestEnd = searchFloor + Math.floor(run / 2);
    }

    if (bestEnd <= start) bestEnd = hard;
    ends.push(bestEnd);
    start = bestEnd;
  }

  return ends;
}

/** Keep only slices that contain real glyphs or rules, not paper + sidebar fill. */
export function contentPageSlices(
  pageEnds: number[],
  contentRowCount: (start: number, end: number) => number,
  minContentRows = 12,
): { start: number; end: number }[] {
  let start = 0;
  const slices: { start: number; end: number }[] = [];
  for (const end of pageEnds) {
    if (end > start && contentRowCount(start, end) >= minContentRows) {
      slices.push({ start, end });
    }
    start = end;
  }
  return slices;
}

function isSidebarNavy(r: number, g: number, b: number): boolean {
  return r < 90 && g < 120 && b > r && b < 150;
}

function isPaper(r: number, g: number, b: number, a: number): boolean {
  if (a < 16) return true;
  return r > 246 && g > 246 && b > 246;
}

/** True when the row has no glyphs/rules — sidebar fill and white paper do not count. */
export function canvasRowIsBlank(data: Uint8ClampedArray, width: number, y: number): boolean {
  if (y < 0 || width <= 0) return true;
  const step = 2;
  const row = y * width * 4;
  for (let x = 0; x < width; x += step) {
    const i = row + x * 4;
    const r = data[i] ?? 255;
    const g = data[i + 1] ?? 255;
    const b = data[i + 2] ?? 255;
    const a = data[i + 3] ?? 255;
    if (isPaper(r, g, b, a) || isSidebarNavy(r, g, b)) continue;
    return false;
  }
  return true;
}
