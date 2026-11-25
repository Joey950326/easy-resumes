let seq = 0;

/** Stable-enough ids for list keys within a browser session. */
export function nextResumeEditorId(prefix: string): string {
  seq += 1;
  return `${prefix}-${seq}`;
}