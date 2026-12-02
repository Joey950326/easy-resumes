import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "@/lib/i18n/locales/en.json";
import zhCN from "@/lib/i18n/locales/zh-CN.json";

import { htmlLangForUiLocale, type UiLocale } from "./ui-locale";

const RESOURCES = {
  en: { app: en },
  "zh-CN": { app: zhCN },
} as const;

let initPromise: Promise<void> | null = null;

export function getI18n() {
  return i18n;
}

export function tApp(key: string, options?: Record<string, unknown>): string {
  return i18n.t(key, { ns: "app", ...options });
}

export function syncDocumentLang(locale: UiLocale): void {
  if (typeof document !== "undefined") {
    document.documentElement.lang = htmlLangForUiLocale(locale);
  }
}

export async function ensureI18nInitialized(locale: UiLocale): Promise<void> {
  if (i18n.isInitialized) {
    if (i18n.language !== locale) {
      await i18n.changeLanguage(locale);
    }
    syncDocumentLang(locale);
    return;
  }
  if (!initPromise) {
    initPromise = i18n
      .use(initReactI18next)
      .init({
        resources: RESOURCES,
        lng: locale,
        fallbackLng: "en",
        supportedLngs: ["en", "zh-CN"],
        ns: ["app"],
        defaultNS: "app",
        interpolation: { escapeValue: false },
      })
      .then(() => undefined);
  }
  await initPromise;
  syncDocumentLang(locale);
}

export async function changeUiLanguage(locale: UiLocale): Promise<void> {
  await ensureI18nInitialized(locale);
  await i18n.changeLanguage(locale);
  syncDocumentLang(locale);
}