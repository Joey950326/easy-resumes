"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { Eye, FileDown, Printer, RotateCcw, Save, Upload } from "lucide-react";

import { useResumeEditorShell } from "@/components/editor/resume-editor-shell";
import { Button } from "@/components/ui/button";
import { RESUME_STORAGE_KEY } from "@/lib/resume/constants";
import {
  fetchDefaultResumeSnapshot,
  parseResumeSnapshotJson,
  saveResumeToLocalStorage,
} from "@/lib/resume/snapshot";

const ResumePreviewDialog = dynamic(
  () =>
    import("@/components/editor/resume-preview-dialog").then((mod) => ({
      default: mod.ResumePreviewDialog,
    })),
  { ssr: false },
);

export function EditorToolbar() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const { applyLoadedSnapshot } = useResumeEditorShell();

  function handleSave() {
    saveResumeToLocalStorage();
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
      try {
        const obj = parseResumeSnapshotJson(raw);
        applyLoadedSnapshot(obj);
        localStorage.setItem(RESUME_STORAGE_KEY, JSON.stringify(obj, null, 2));
        window.alert("已从 JSON 文件加载");
      } catch (err) {
        window.alert(
          `无法解析 JSON：${err instanceof Error ? err.message : String(err)}`
        );
      }
    };
    reader.onerror = function () {
      window.alert("读取文件失败");
    };
    reader.readAsText(file, "UTF-8");
  }

  async function handleReset() {
    if (!window.confirm("确定要加载默认模板吗？当前未保存的内容将丢失。")) {
      return;
    }
    try {
      const obj = await fetchDefaultResumeSnapshot();
      applyLoadedSnapshot(obj);
      localStorage.removeItem(RESUME_STORAGE_KEY);
      window.alert("已加载默认模板");
    } catch (err) {
      window.alert(
        `无法加载默认模板：${err instanceof Error ? err.message : String(err)}`
      );
    }
  }

  async function handleExportPdf() {
    const { exportResumePdf } = await import("@/lib/resume/export");
    await exportResumePdf();
  }

  async function handlePrint() {
    const { printResume } = await import("@/lib/resume/export");
    printResume();
  }

  function preloadPreviewDialog() {
    void import("@/components/editor/resume-preview-dialog");
  }

  function handlePreviewOpen() {
    setPreviewOpen(true);
  }

  return (
    <>
      <ResumePreviewDialog open={previewOpen} onOpenChange={setPreviewOpen} />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          className="bg-[#3498db] hover:bg-[#2980b9]"
          onClick={() => void handleExportPdf()}
        >
          <FileDown className="size-4" aria-hidden />
          导出 PDF
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => void handlePrint()}
        >
          <Printer className="size-4" aria-hidden />
          打印 / 另存为 PDF
        </Button>
        <Button
          type="button"
          size="sm"
          className="bg-[#8e44ad] hover:bg-[#7d3c98]"
          onMouseEnter={preloadPreviewDialog}
          onFocus={preloadPreviewDialog}
          onClick={handlePreviewOpen}
        >
          <Eye className="size-4" aria-hidden />
          预览
        </Button>
        <Button
          type="button"
          size="sm"
          className="bg-[#27ae60] hover:bg-[#219a52]"
          onClick={handleSave}
        >
          <Save className="size-4" aria-hidden />
          保存到本地
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={handleLoadClick}>
          <Upload className="size-4" aria-hidden />
          加载
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={() => void handleReset()}>
          <RotateCcw className="size-4" aria-hidden />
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