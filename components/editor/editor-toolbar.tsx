"use client";

import { useRef, useState } from "react";
import { Eye, FileDown, Printer, RotateCcw, Save, Upload } from "lucide-react";
import { useTranslation } from "react-i18next";

import { ResumePreviewDialog } from "@/components/editor/resume-preview-dialog";
import { useResumeEditorShell } from "@/components/editor/resume-editor-shell";
import { Button } from "@/components/ui/button";
import { RESUME_STORAGE_KEY } from "@/lib/resume/constants";
import {
  fetchDefaultResumeSnapshot,
  parseResumeSnapshotJson,
  saveResumeToLocalStorage,
  tryPersistResumeSnapshotToLocalStorage,
} from "@/lib/resume/snapshot";
import { appAlert, appConfirm } from "@/lib/ui/app-messages";

/** Set true to show browser print / save-as-PDF in the toolbar. */
const SHOW_BROWSER_PRINT = false;

export function EditorToolbar() {
  const { t } = useTranslation("app");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const { applyLoadedSnapshot, entryLayoutId } = useResumeEditorShell();

  function handleSave() {
    void saveResumeToLocalStorage();
  }

  function handleLoadClick() {
    fileInputRef.current?.click();
  }

  function handleFileChange(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
      const raw = e.target?.result;
      if (typeof raw !== "string") return;
      void (async () => {
        try {
          const obj = parseResumeSnapshotJson(raw);
          if (!applyLoadedSnapshot(obj)) return;
          const persist = tryPersistResumeSnapshotToLocalStorage(obj);
          if (persist.ok) {
            await appAlert(t("messages.loadedFromFile"), { title: t("messages.loadSuccess") });
            return;
          }
          if (persist.reason === "quota") {
            await appAlert(t("messages.loadedNoDraftQuota"), {
              title: t("messages.loadedNoDraftTitle"),
            });
            return;
          }
          await appAlert(t("messages.loadedNoDraftOther", { message: persist.message }), {
            title: t("messages.loadedNoDraftTitle"),
          });
        } catch (err) {
          await appAlert(
            t("messages.parseJsonError", {
              message: err instanceof Error ? err.message : String(err),
            }),
          );
        }
      })();
    };
    reader.onerror = function () {
      void appAlert(t("messages.readFileError"));
    };
    reader.readAsText(file, "UTF-8");
  }

  async function handleReset() {
    if (
      !(await appConfirm(t("messages.resetConfirm"), {
        title: t("messages.resetTitle"),
        destructive: true,
        confirmLabel: t("messages.resetConfirmButton"),
      }))
    ) {
      return;
    }
    try {
      const obj = await fetchDefaultResumeSnapshot(undefined, entryLayoutId);
      if (!applyLoadedSnapshot(obj)) return;
      localStorage.removeItem(RESUME_STORAGE_KEY);
      await appAlert(t("messages.resetSuccess"), { title: t("messages.resetSuccessTitle") });
    } catch (err) {
      await appAlert(
        t("messages.resetLoadError", {
          message: err instanceof Error ? err.message : String(err),
        }),
      );
    }
  }

  async function handleExportPdf() {
    const { exportResumePdf, releaseExportUiLock } = await import("@/lib/resume/export");
    try {
      await exportResumePdf();
    } catch {
      releaseExportUiLock();
    }
  }

  async function handlePrint() {
    const { printResume } = await import("@/lib/resume/export");
    printResume();
  }

  function handlePreviewOpen() {
    setPreviewOpen(true);
  }

  return (
    <>
      <ResumePreviewDialog open={previewOpen} onOpenChange={setPreviewOpen} />
      <div className="action-group-doodle flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          className="doodle-btn doodle-btn-primary doodle-btn-sm border-0 shadow-none"
          onClick={() => void handleExportPdf()}
        >
          <FileDown data-icon="inline-start" aria-hidden />
          {t("toolbar.exportPdf")}
        </Button>
        {SHOW_BROWSER_PRINT ? (
          <Button
            type="button"
            size="sm"
            className="doodle-btn doodle-btn-secondary doodle-btn-sm border shadow-none"
            onClick={() => void handlePrint()}
          >
            <Printer data-icon="inline-start" aria-hidden />
            {t("toolbar.print")}
          </Button>
        ) : null}
        <Button
          type="button"
          size="sm"
          className="doodle-btn doodle-btn-secondary doodle-btn-sm border shadow-none"
          onClick={handlePreviewOpen}
        >
          <Eye data-icon="inline-start" aria-hidden />
          {t("toolbar.preview")}
        </Button>
        <Button
          type="button"
          size="sm"
          className="doodle-btn doodle-btn-secondary doodle-btn-sm border shadow-none"
          onClick={handleSave}
        >
          <Save data-icon="inline-start" aria-hidden />
          {t("toolbar.save")}
        </Button>
        <Button
          type="button"
          size="sm"
          className="doodle-btn doodle-btn-secondary doodle-btn-sm border shadow-none"
          onClick={handleLoadClick}
        >
          <Upload data-icon="inline-start" aria-hidden />
          {t("toolbar.load")}
        </Button>
        <Button
          type="button"
          size="sm"
          className="doodle-btn doodle-btn-secondary doodle-btn-sm border border-red-300 text-red-700 shadow-none hover:border-red-500 hover:text-red-800"
          onClick={() => void handleReset()}
        >
          <RotateCcw data-icon="inline-start" aria-hidden />
          {t("toolbar.reset")}
        </Button>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          handleFileChange(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </>
  );
}