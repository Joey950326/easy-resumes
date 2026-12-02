"use client";

import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { persistAndChangeLocale } from "@/components/providers/i18n-provider";
import type { UiLocale } from "@/lib/i18n/ui-locale";

type LocaleSwitcherProps = {
  variant?: "default" | "doodle";
};

export function LocaleSwitcher({ variant = "default" }: LocaleSwitcherProps) {
  const { t, i18n } = useTranslation("app");
  const current = (i18n.language === "zh-CN" ? "zh-CN" : "en") satisfies UiLocale;

  const isDoodle = variant === "doodle";

  const shellClass = isDoodle
    ? "flex items-center gap-0.5"
    : "flex items-center gap-0.5 rounded-md border border-input p-0.5";

  const btnClass = isDoodle
    ? "h-8 min-h-8 rounded-full px-3.5 text-xs font-bold"
    : "h-7 px-2 text-xs";

  function pressed(locale: UiLocale) {
    return current === locale;
  }

  return (
    <div className={shellClass}>
      <Button
        type="button"
        size="sm"
        variant={pressed("en") ? (isDoodle ? "default" : "secondary") : "ghost"}
        className={`${btnClass} ${isDoodle && pressed("en") ? "bg-[var(--doodle-accent)] text-[var(--doodle-accent-on)] hover:bg-[var(--doodle-accent)]" : ""}`}
        aria-pressed={pressed("en")}
        onClick={() => void persistAndChangeLocale("en")}
      >
        {t("toolbar.localeEn")}
      </Button>
      <Button
        type="button"
        size="sm"
        variant={pressed("zh-CN") ? (isDoodle ? "default" : "secondary") : "ghost"}
        className={`${btnClass} ${isDoodle && pressed("zh-CN") ? "bg-[var(--doodle-accent)] text-[var(--doodle-accent-on)] hover:bg-[var(--doodle-accent)]" : ""}`}
        aria-pressed={pressed("zh-CN")}
        onClick={() => void persistAndChangeLocale("zh-CN")}
      >
        {t("toolbar.localeZh")}
      </Button>
    </div>
  );
}