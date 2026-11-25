import {
  DEFAULT_RESUME_JSON_PATH,
  RESUME_JSON_FILENAME,
  RESUME_STORAGE_KEY,
} from "@/lib/resume/constants";
import { applyResumeSnapshotToDom, rebindResumeAfterLoad } from "@/lib/resume/dom-rebind";

export type ResumeSnapshot = {
  version: number;
  savedAt: string | null;
  html: string;
  photo: string;
};

export function getResumeSnapshot(): ResumeSnapshot {
  const resume = document.getElementById("resume");
  const img = document.getElementById("photoImg") as HTMLImageElement | null;
  return {
    version: 1,
    savedAt: new Date().toISOString(),
    html: resume?.innerHTML ?? "",
    photo: img?.src && img.src !== window.location.href ? img.src : "",
  };
}

export function applyResumeSnapshot(obj: ResumeSnapshot): boolean {
  if (!obj || typeof obj.html !== "string" || !obj.html.trim()) {
    window.alert("无效的简历 JSON：缺少 html 内容");
    return false;
  }
  const resume = document.getElementById("resume");
  if (!resume) {
    window.alert("未找到简历编辑区");
    return false;
  }
  applyResumeSnapshotToDom(resume, obj);
  rebindResumeAfterLoad();
  return true;
}

export function downloadResumeJson(jsonText: string): void {
  const blob = new Blob([jsonText], { type: "application/json;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = RESUME_JSON_FILENAME;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 0);
}

export function saveResumeToLocalStorage(): void {
  const data = getResumeSnapshot();
  const jsonText = JSON.stringify(data, null, 2);
  localStorage.setItem(RESUME_STORAGE_KEY, jsonText);
  downloadResumeJson(jsonText);
  window.alert("已保存到浏览器本地存储，并已下载 resume.json");
}

export function parseResumeSnapshotJson(raw: string): ResumeSnapshot {
  const obj = JSON.parse(raw) as ResumeSnapshot;
  if (!obj || typeof obj.html !== "string") {
    throw new Error("缺少 html 字段");
  }
  return {
    version: typeof obj.version === "number" ? obj.version : 1,
    savedAt: obj.savedAt ?? null,
    html: obj.html,
    photo: typeof obj.photo === "string" ? obj.photo : "",
  };
}

export function loadResumeFromLocalStorage(): boolean {
  const data = localStorage.getItem(RESUME_STORAGE_KEY);
  if (!data) {
    window.alert("没有找到已保存的内容");
    return false;
  }
  try {
    const obj = parseResumeSnapshotJson(data);
    if (applyResumeSnapshot(obj)) {
      window.alert("已加载浏览器本地存储中的简历");
      return true;
    }
  } catch (err) {
    window.alert(`无法解析 JSON：${err instanceof Error ? err.message : String(err)}`);
  }
  return false;
}

export async function fetchDefaultResumeSnapshot(): Promise<ResumeSnapshot> {
  const res = await fetch(DEFAULT_RESUME_JSON_PATH, { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const obj = (await res.json()) as ResumeSnapshot;
  return parseResumeSnapshotJson(JSON.stringify(obj));
}

export async function resetToDefaultResume(): Promise<boolean> {
  if (!window.confirm("确定要加载默认模板吗？当前未保存的内容将丢失。")) {
    return false;
  }
  try {
    const obj = await fetchDefaultResumeSnapshot();
    if (applyResumeSnapshot(obj)) {
      localStorage.removeItem(RESUME_STORAGE_KEY);
      window.alert("已加载默认模板");
      return true;
    }
  } catch (err) {
    window.alert(
      `无法加载默认模板：${err instanceof Error ? err.message : String(err)}`
    );
  }
  return false;
}