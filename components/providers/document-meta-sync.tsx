"use client";

import { useEffect } from "react";
import { useTranslation } from "react-i18next";

export function DocumentMetaSync() {
  const { t, i18n } = useTranslation("app");

  useEffect(() => {
    document.title = t("meta.title");
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", t("meta.description"));
  }, [t, i18n.language]);

  return null;
}