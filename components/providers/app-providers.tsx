"use client";

import type { ReactNode } from "react";

import { AppMessageHost } from "@/components/providers/app-message-host";
import { DocumentMetaSync } from "@/components/providers/document-meta-sync";
import { I18nProvider } from "@/components/providers/i18n-provider";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <DocumentMetaSync />
      {children}
      <AppMessageHost />
    </I18nProvider>
  );
}