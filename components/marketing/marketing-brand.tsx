"use client";

import { useTranslation } from "react-i18next";

export function MarketingBrand() {
  const { t } = useTranslation("app");

  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="brand-mark" aria-hidden="true">
        E
      </div>
      <div className="brand-copy min-w-0">
        <strong>{t("home.brandTitle")}</strong>
        <span>{t("home.brandSub")}</span>
      </div>
    </div>
  );
}