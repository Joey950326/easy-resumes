"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { I18nextProvider } from "react-i18next";

import { changeUiLanguage, ensureI18nInitialized, getI18n } from "@/lib/i18n/client";
import { resolveUiLocale, writeUiLocale, type UiLocale } from "@/lib/i18n/ui-locale";

type I18nProviderProps = {
  children: ReactNode;
};

export function I18nProvider({ children }: I18nProviderProps) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const resolved = resolveUiLocale(window.localStorage);
    void ensureI18nInitialized(resolved).then(() => setReady(true));
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-full flex-1 items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    );
  }

  return <I18nextProvider i18n={getI18n()}>{children}</I18nextProvider>;
}

export async function persistAndChangeLocale(next: UiLocale): Promise<void> {
  writeUiLocale(window.localStorage, next);
  await changeUiLanguage(next);
  const { refreshEditorChromeInDom } = await import("@/lib/i18n/refresh-editor-chrome");
  refreshEditorChromeInDom();
}