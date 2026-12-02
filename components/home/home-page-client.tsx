"use client";

import { useTranslation } from "react-i18next";

import { LocalePill } from "@/components/marketing/locale-pill";
import { MarketingBrand } from "@/components/marketing/marketing-brand";
import { MarketingToastHost } from "@/components/marketing/marketing-toast-host";
import { TemplateGrid } from "@/components/marketing/template-grid";

export function HomePageClient() {
  const { t } = useTranslation("app");

  return (
    <div className="marketing-app home-shell">
      <header className="home-header">
        <div className="home-header-inner">
          <MarketingBrand />
          <LocalePill />
        </div>
      </header>
      <main className="home-main">
        <div className="home-hero">
          <p className="home-eyebrow">{t("home.eyebrow")}</p>
          <h1>{t("home.headline")}</h1>
          <p>{t("home.subcopy")}</p>
        </div>
        <TemplateGrid />
      </main>
      <MarketingToastHost />
    </div>
  );
}