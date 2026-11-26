/**
 * Run: node scripts/check-pdf-page-breaks.mjs
 */

function choosePageSliceEnds(totalHeight, maxPageHeight, isBlankRow) {
  if (totalHeight <= 0) return [];
  if (maxPageHeight <= 0 || totalHeight <= maxPageHeight) return [totalHeight];
  const minFill = Math.max(1, Math.floor(maxPageHeight * 0.62));
  const minGap = 4;
  const ends = [];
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

let failed = 0;
function assert(cond, msg) {
  if (!cond) {
    console.error("FAIL:", msg);
    failed++;
  }
}

const textRows = new Set([10, 11, 12, 40, 41, 42, 90, 91, 92]);
const ends = choosePageSliceEnds(100, 50, (y) => !textRows.has(y));
assert(ends[ends.length - 1] === 100, "covers full height");
assert(ends.every((end, i) => end > (i === 0 ? 0 : ends[i - 1])), "strictly increasing");
assert(!ends.some((end) => textRows.has(end - 1) && end < 100), "does not end on a text row except document end");
assert(ends[0] < 50, "first page breaks before the hard cut through later text");
assert(ends[0] > 42, "first break is in the gap after the second text band");

if (failed) process.exit(1);
console.log("OK: page breaks prefer blank rows", ends);

function contentPageSlices(pageEnds, contentRowCount, minContentRows = 12) {
  let start = 0;
  const slices = [];
  for (const end of pageEnds) {
    if (end > start && contentRowCount(start, end) >= minContentRows) slices.push({ start, end });
    start = end;
  }
  return slices;
}

const text = new Set();
for (let y = 10; y < 40; y++) text.add(y);
const slices = contentPageSlices([80, 160], (start, end) => {
  let n = 0;
  for (let y = start; y < end; y++) if (text.has(y)) n++;
  return n;
});
assert(slices.length === 1 && slices[0].start === 0 && slices[0].end === 80, "drops trailing page with no body text");

if (failed) process.exit(1);
console.log("OK: contentless pages are omitted", slices);
