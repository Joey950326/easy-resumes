"use client";

import { useRef, useState } from "react";
import { Eye, FileDown, Printer, RotateCcw, Save, Upload } from "lucide-react";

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
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const { applyLoadedSnapshot } = useResumeEditorShell();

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
          applyLoadedSnapshot(obj);
          const persist = tryPersistResumeSnapshotToLocalStorage(obj);
          if (persist.ok) {
            await appAlert("已从 JSON 文件加载", { title: "加载成功" });
            return;
          }
          if (persist.reason === "quota") {
            await appAlert(
              "简历已显示在编辑器中，但体积超过浏览器本地存储上限，未写入自动草稿。请用「保存」下载 JSON 备份，或压缩头像后重试。",
              { title: "已加载（未写入本地草稿）" },
            );
            return;
          }
          await appAlert(
            `简历已显示，但无法写入浏览器本地存储：${persist.message}`,
            { title: "已加载（未写入本地草稿）" },
          );
        } catch (err) {
          await appAlert(
            `无法解析 JSON：${err instanceof Error ? err.message : String(err)}`,
          );
        }
      })();
    };
    reader.onerror = function () {
      void appAlert("读取文件失败");
    };
    reader.readAsText(file, "UTF-8");
  }

  async function handleReset() {
    if (
      !(await appConfirm("确定要加载默认模板吗？当前未保存的内容将丢失。", {
        title: "重置模板",
        destructive: true,
        confirmLabel: "加载默认模板",
      }))
    ) {
      return;
    }
    try {
      const obj = await fetchDefaultResumeSnapshot();
      applyLoadedSnapshot(obj);
      localStorage.removeItem(RESUME_STORAGE_KEY);
      await appAlert("已加载默认模板", { title: "重置成功" });
    } catch (err) {
      await appAlert(
        `无法加载默认模板：${err instanceof Error ? err.message : String(err)}`,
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
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" onClick={() => void handleExportPdf()}>
          <FileDown data-icon="inline-start" aria-hidden />
          导出 PDF
        </Button>
        {SHOW_BROWSER_PRINT ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void handlePrint()}
          >
            <Printer data-icon="inline-start" aria-hidden />
            打印 / 另存为 PDF
          </Button>
        ) : null}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handlePreviewOpen}
        >
          <Eye data-icon="inline-start" aria-hidden />
          预览
        </Button>
        <Button type="button" size="sm" onClick={handleSave}>
          <Save data-icon="inline-start" aria-hidden />
          保存到本地
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={handleLoadClick}>
          <Upload data-icon="inline-start" aria-hidden />
          加载
        </Button>
        <Button
          type="button"
          variant="destructive"
          size="sm"
          onClick={() => void handleReset()}
        >
          <RotateCcw data-icon="inline-start" aria-hidden />
          重置模板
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