"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslation } from "react-i18next";

import { EditorToolbar } from "@/components/editor/editor-toolbar";
import { ResumePrintLayout } from "@/components/editor/resume-print-layout";
import {
  ResumeEditorProvider,
  ResumeEditorView,
} from "@/components/editor/resume-editor-shell";
import { LocalePill } from "@/components/marketing/locale-pill";
import {
  parseTemplateSkin,
  templateSkinNameKey,
} from "@/lib/marketing/template-skin";
import { resumeLayoutFromTemplateSkin } from "@/lib/resume/layout";

export function EditorPageClient() {
  const { t } = useTranslation("app");
  const searchParams = useSearchParams();
  const skin = parseTemplateSkin(searchParams.get("skin"));
  const templateName = t(templateSkinNameKey(skin));
  const entryLayoutId = resumeLayoutFromTemplateSkin(skin);

  return (
    <ResumeEditorProvider entryLayoutId={entryLayoutId}>
      <ResumePrintLayout />
      <div className="marketing-app editor-shell-doodle">
        <header className="editor-topbar resume-editor-chrome">
          <div className="editor-topbar-inner">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/"
                className="doodle-btn doodle-btn-secondary doodle-btn-sm inline-flex"
                aria-label={t("editor.backHome")}
              >
                <ChevronLeft className="size-4" aria-hidden />
              </Link>
              <div className="editor-meta grid gap-0.5">
                <strong>{templateName}</strong>
                <span>{t("editor.hintBar")}</span>
              </div>
            </div>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <EditorToolbar />
              <LocalePill />
            </div>
          </div>
        </header>
        <main className="editor-stage-doodle w-full flex-1">
          <div className="editor-hint-doodle resume-editor-chrome">
            <div>
              <strong className="text-[var(--doodle-accent)]">{t("editor.hintTitle")}</strong>
              <span> {t("editor.hintBody")}</span>
            </div>
          </div>
          <div className="editor-resume-shell">
            <ResumeEditorView />
          </div>
        </main>
      </div>
    </ResumeEditorProvider>
  );
}