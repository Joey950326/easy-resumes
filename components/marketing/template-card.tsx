"use client";

import { Lock } from "lucide-react";
import { useTranslation } from "react-i18next";

import Link from "next/link";

import { preloadEditorRoute } from "@/components/navigation/editor-entry-link";
import { showMarketingToast } from "@/lib/ui/marketing-toast";
import { TemplatePreviewSheet } from "@/components/marketing/template-preview-sheet";
import {
  editorHrefForSkin,
  type TemplateCardMeta,
} from "@/lib/marketing/template-skin";

type TemplateCardProps = {
  meta: TemplateCardMeta;
};

export function TemplateCard({ meta }: TemplateCardProps) {
  const { t } = useTranslation("app");
  const { skin, proDisplay, featured } = meta;
  const name = t(`home.templates.${skin}.name`);
  const desc = t(`home.templates.${skin}.desc`);
  const tags = t(`home.templates.${skin}.tags`, {
    returnObjects: true,
  }) as string[];

  const planTag = proDisplay ? (
    <span className="template-tag template-tag-pro">{t("home.proTag")}</span>
  ) : (
    <span className="template-tag template-tag-free">{t("home.freeTag")}</span>
  );

  const className = [
    "template-card",
    proDisplay ? "is-locked" : "",
    featured ? "is-featured" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const cta = proDisplay ? (
    <span className="template-cta opacity-90">
      <Lock className="size-3.5" aria-hidden />
      {t("home.unlockTemplate")}
    </span>
  ) : (
    <span className="template-cta">
      {t("home.useTemplate")} →
    </span>
  );

  const inner = (
    <>
      <div className="template-preview">
        {proDisplay ? (
          <span className="lock-badge">
            <Lock className="size-3" aria-hidden />
            {t("home.lockedLabel")}
          </span>
        ) : null}
        <TemplatePreviewSheet skin={skin} />
      </div>
      <div className="template-body">
        <div className="template-tags">
          {planTag}
          {tags.map((tag) => (
            <span key={tag} className="template-tag">
              {tag}
            </span>
          ))}
        </div>
        <h2>{name}</h2>
        <p>{desc}</p>
        {cta}
      </div>
    </>
  );

  if (proDisplay) {
    return (
      <button
        type="button"
        className={className}
        aria-label={name}
        onClick={() =>
          showMarketingToast({
            title: t("home.proComingSoonTitle"),
            body: t("home.proComingSoonBody"),
          })
        }
      >
        {inner}
      </button>
    );
  }

  return (
    <Link
      href={editorHrefForSkin(skin)}
      className={`${className} block w-full no-underline`}
      aria-label={name}
      prefetch
      onMouseEnter={preloadEditorRoute}
      onFocus={preloadEditorRoute}
    >
      {inner}
    </Link>
  );
}