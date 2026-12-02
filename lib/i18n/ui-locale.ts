import { RESUME_STORAGE_KEY } from "@/lib/resume/constants";
import type { ResumeLayoutId } from "@/lib/resume/layout";

export const UI_LOCALE_STORAGE_KEY = "uiLocale";

/** Set when v1 legacy migration has run (prevents re-migration if uiLocale is cleared). */
export const UI_LOCALE_LEGACY_MIGRATION_KEY = "uiLocaleLegacyMigratedV1";

export type UiLocale = "en" | "zh-CN";

export const DEFAULT_UI_LOCALE: UiLocale = "en";

export const DEFAULT_RESUME_JSON_PATH_EN = "/default-resume.json";
export const DEFAULT_RESUME_JSON_PATH_ZH = "/default-resume.zh-CN.json";
export const DEFAULT_RESUME_CLASSIC_JSON_PATH_EN = "/default-resume.classic.json";
export const DEFAULT_RESUME_CLASSIC_JSON_PATH_ZH = "/default-resume.classic.zh-CN.json";

export function isUiLocale(value: string): value is UiLocale {
  return value === "en" || value === "zh-CN";
}

export function getDefaultResumePath(locale: UiLocale, layoutId: ResumeLayoutId = "two"): string {
  if (layoutId === "classic") {
    return locale === "zh-CN"
      ? DEFAULT_RESUME_CLASSIC_JSON_PATH_ZH
      : DEFAULT_RESUME_CLASSIC_JSON_PATH_EN;
  }
  return locale === "zh-CN" ? DEFAULT_RESUME_JSON_PATH_ZH : DEFAULT_RESUME_JSON_PATH_EN;
}

export function htmlLangForUiLocale(locale: UiLocale): string {
  return locale;
}

/** Storage adapter for tests (inject localStorage-like API). */
export type LocaleStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export function readUiLocale(storage: LocaleStorage): UiLocale | null {
  const raw = storage.getItem(UI_LOCALE_STORAGE_KEY);
  if (raw === null) return null;
  return isUiLocale(raw) ? raw : null;
}

export function writeUiLocale(storage: LocaleStorage, locale: UiLocale): void {
  storage.setItem(UI_LOCALE_STORAGE_KEY, locale);
  storage.setItem(UI_LOCALE_LEGACY_MIGRATION_KEY, "1");
}

/**
 * One-time migration: existing draft without uiLocale → zh-CN.
 * Returns the locale written, or null if migration did not run.
 */
export function runUiLocaleMigration(storage: LocaleStorage): UiLocale | null {
  if (readUiLocale(storage) !== null) return null;
  if (storage.getItem(UI_LOCALE_LEGACY_MIGRATION_KEY)) return null;
  if (!storage.getItem(RESUME_STORAGE_KEY)) return null;
  storage.setItem(UI_LOCALE_STORAGE_KEY, "zh-CN");
  storage.setItem(UI_LOCALE_LEGACY_MIGRATION_KEY, "1");
  return "zh-CN";
}

/** Effective locale after optional migration. */
export function resolveUiLocale(storage: LocaleStorage): UiLocale {
  runUiLocaleMigration(storage);
  return readUiLocale(storage) ?? DEFAULT_UI_LOCALE;
}