"use client";

import { useTranslation } from "react-i18next";

import { EditorEntryLink } from "@/components/navigation/editor-entry-link";
import { LocaleSwitcher } from "@/components/editor/locale-switcher";

export function HomePageClient() {
  const { t } = useTranslation("app");

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
          <span className="font-semibold tracking-tight">Easy Resumes</span>
          <div className="flex items-center gap-2">
            <LocaleSwitcher />
            <EditorEntryLink href="/editor" buttonProps={{ variant: "outline", size: "sm" }}>
              {t("home.enterEditor")}
            </EditorEntryLink>
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-6 px-4 py-16">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("home.headline")}</h1>
        <p className="max-w-xl text-lg text-muted-foreground">{t("home.subcopy")}</p>
        <div>
          <EditorEntryLink href="/editor" buttonProps={{ size: "lg" }}>
            {t("home.openEditor")}
          </EditorEntryLink>
        </div>
      </main>
    </div>
  );
}