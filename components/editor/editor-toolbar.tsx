"use client";

import { useRef } from "react";
import { RotateCcw, Save, Upload } from "lucide-react";

import { useResumeEditorShell } from "@/components/editor/resume-editor-shell";
import { Button } from "@/components/ui/button";
import { RESUME_STORAGE_KEY } from "@/lib/resume/constants";
import {
  fetchDefaultResumeSnapshot,
  parseResumeSnapshotJson,
  saveResumeToLocalStorage,
} from "@/lib/resume/snapshot";

export function EditorToolbar() {
  const fileInputRef = useRef<HTMLInputElement>(null);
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

  return (
  <>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" className="bg-[#27ae60] hover:bg-[#219a52]" onClick={handleSave}>
          <Save className="size-4" aria-hidden />
          保存到本地
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={handleLoadClick}>
          <Upload className="size-4" aria-hidden />
          加载
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={handleReset}>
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