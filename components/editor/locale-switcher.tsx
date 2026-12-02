"use client";

import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { persistAndChangeLocale } from "@/components/providers/i18n-provider";
import type { UiLocale } from "@/lib/i18n/ui-locale";

export function LocaleSwitcher() {
  const { i18n } = useTranslation("app");
  const current = (i18n.language === "zh-CN" ? "zh-CN" : "en") satisfies UiLocale;

  return (
    <div className="flex items-center gap-0.5 rounded-md border border-input p-0.5">
      <Button
        type="button"
        size="sm"
        variant={current === "en" ? "secondary" : "ghost"}
        className="h-7 px-2 text-xs"
        onClick={() => void persistAndChangeLocale("en")}
      >
        EN
      </Button>
      <Button
        type="button"
        size="sm"
        variant={current === "zh-CN" ? "secondary" : "ghost"}
        className="h-7 px-2 text-xs"
        onClick={() => void persistAndChangeLocale("zh-CN")}
      >
        中文
      </Button>
    </div>
  );
}