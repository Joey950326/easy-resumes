import { describe, expect, it, beforeEach } from "vitest";

import { RESUME_STORAGE_KEY } from "@/lib/resume/constants";

import {
  DEFAULT_UI_LOCALE,
  getDefaultResumePath,
  readUiLocale,
  resolveUiLocale,
  runUiLocaleMigration,
  UI_LOCALE_STORAGE_KEY,
  writeUiLocale,
  type LocaleStorage,
} from "./ui-locale";

function makeStorage(): LocaleStorage & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem(key) {
      return map.get(key) ?? null;
    },
    setItem(key, value) {
      map.set(key, value);
    },
  };
}

describe("getDefaultResumePath", () => {
  it("maps en to canonical English default", () => {
    expect(getDefaultResumePath("en")).toBe("/default-resume.json");
  });

  it("maps zh-CN to Chinese default", () => {
    expect(getDefaultResumePath("zh-CN")).toBe("/default-resume.zh-CN.json");
  });

  it("maps classic layout to classic defaults", () => {
    expect(getDefaultResumePath("en", "classic")).toBe("/default-resume.classic.json");
    expect(getDefaultResumePath("zh-CN", "classic")).toBe(
      "/default-resume.classic.zh-CN.json",
    );
  });
});

describe("ui locale migration", () => {
  let storage: ReturnType<typeof makeStorage>;

  beforeEach(() => {
    storage = makeStorage();
  });

  it("defaults to en when no draft and no uiLocale", () => {
    expect(resolveUiLocale(storage)).toBe(DEFAULT_UI_LOCALE);
  });

  it("migrates to zh-CN once when resumeData exists and uiLocale missing", () => {
    storage.setItem(RESUME_STORAGE_KEY, "{}");
    expect(runUiLocaleMigration(storage)).toBe("zh-CN");
    expect(readUiLocale(storage)).toBe("zh-CN");
    expect(resolveUiLocale(storage)).toBe("zh-CN");
  });

  it("does not override existing uiLocale", () => {
    storage.setItem(RESUME_STORAGE_KEY, "{}");
    writeUiLocale(storage, "en");
    expect(runUiLocaleMigration(storage)).toBeNull();
    expect(resolveUiLocale(storage)).toBe("en");
  });

  it("does not migrate when only uiLocale was cleared but migration already ran", () => {
    storage.setItem(RESUME_STORAGE_KEY, "{}");
    writeUiLocale(storage, "en");
    storage.map.delete(UI_LOCALE_STORAGE_KEY);
    expect(runUiLocaleMigration(storage)).toBeNull();
    expect(resolveUiLocale(storage)).toBe("en");
  });
});