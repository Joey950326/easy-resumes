import { describe, expect, it } from "vitest";

import { parseResumeSnapshotJson } from "./snapshot";

describe("parseResumeSnapshotJson layoutId", () => {
  const base = { html: "<div class=\"main-content\"></div>", photo: "" };

  it("defaults v1 without layoutId to two", () => {
    const parsed = parseResumeSnapshotJson(JSON.stringify({ ...base, version: 1 }));
    expect(parsed.layoutId).toBe("two");
    expect(parsed.version).toBe(1);
  });

  it("accepts v2 with classic", () => {
    const parsed = parseResumeSnapshotJson(
      JSON.stringify({ ...base, version: 2, layoutId: "classic" }),
    );
    expect(parsed.layoutId).toBe("classic");
    expect(parsed.version).toBe(2);
  });

  it("rejects invalid layoutId", () => {
    expect(() =>
      parseResumeSnapshotJson(JSON.stringify({ ...base, version: 2, layoutId: "creative" })),
    ).toThrow(/layoutId/i);
  });
});