import {
  getDefaultResumePath,
  resolveUiLocale,
  type UiLocale,
} from "@/lib/i18n/ui-locale";
import {
  RESUME_STORAGE_KEY,
  formatResumeDownloadFilename,
} from "@/lib/resume/constants";
import { applyResumeSnapshotToDom, rebindResumeAfterLoad } from "@/lib/resume/dom-rebind";
import { tApp } from "@/lib/i18n/client";
import {
  isResumeLayoutId,
  readResumeLayoutFromDom,
  SNAPSHOT_VERSION_WITH_LAYOUT,
  type ResumeLayoutId,
} from "@/lib/resume/layout";
import { appAlert, appConfirm } from "@/lib/ui/app-messages";

export type ResumeSnapshot = {
  version: number;
  savedAt: string | null;
  html: string;
  photo: string;
  layoutId: ResumeLayoutId;
};

function normalizeLayoutIdFromParsed(
  raw: unknown,
  version: number,
): ResumeLayoutId {
  if (raw === undefined || raw === null) {
    if (version < SNAPSHOT_VERSION_WITH_LAYOUT) return "two";
    throw new Error("缺少 layoutId 字段");
  }
  if (typeof raw !== "string" || !isResumeLayoutId(raw)) {
    throw new Error("无效的 layoutId");
  }
  return raw;
}

export function snapshotMatchesLayout(
  snapshot: ResumeSnapshot,
  layoutId: ResumeLayoutId,
): boolean {
  return snapshot.layoutId === layoutId;
}

const CHROME_LOCAL_STORAGE_BUDGET_BYTES = 5 * 1024 * 1024;

/** Remove `#photoImg` data URL from saved html; `photo` field carries the image. */
export function stripEmbeddedPhotoDataUrl(html: string): string {
  if (!html.includes("data:image")) return html;
  return html
    .replace(
      /(<img\b[^>]*\bid=["']photoImg["'][^>]*\bsrc=)["']data:[^"']+["']/gi,
      '$1""',
    )
    .replace(
      /(<img\b[^>]*\bsrc=)["']data:[^"']+["']([^>]*\bid=["']photoImg["'])/gi,
      '$1""$2',
    );
}

export function normalizeSnapshotForPersistence(snapshot: ResumeSnapshot): ResumeSnapshot {
  return {
    ...snapshot,
    html: stripEmbeddedPhotoDataUrl(snapshot.html),
  };
}

export type PersistResumeResult =
  | { ok: true }
  | { ok: false; reason: "quota" | "unknown"; message: string };

export function tryPersistResumeSnapshotToLocalStorage(snapshot: ResumeSnapshot): PersistResumeResult {
  const normalized = normalizeSnapshotForPersistence(snapshot);
  const jsonText = JSON.stringify(normalized);
  try {
    localStorage.setItem(RESUME_STORAGE_KEY, jsonText);
    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const quota =
      err instanceof DOMException &&
      (err.name === "QuotaExceededError" || err.code === 22 || /quota/i.test(message));
    return { ok: false, reason: quota ? "quota" : "unknown", message };
  }
}

export function estimateResumeStorageBytes(snapshot: ResumeSnapshot): number {
  return JSON.stringify(normalizeSnapshotForPersistence(snapshot)).length;
}

export function getResumeSnapshot(): ResumeSnapshot {
  const resume = document.getElementById("resume");
  const img = document.getElementById("photoImg") as HTMLImageElement | null;
  const photo = img?.src && img.src !== window.location.href ? img.src : "";
  const html = resume?.innerHTML ?? "";
  const layoutId = readResumeLayoutFromDom(resume);
  return {
    version: SNAPSHOT_VERSION_WITH_LAYOUT,
    savedAt: new Date().toISOString(),
    html,
    photo,
    layoutId,
  };
}

export function applyResumeSnapshot(obj: ResumeSnapshot): boolean {
  if (!obj || typeof obj.html !== "string" || !obj.html.trim()) {
    void appAlert(tApp("messages.invalidSnapshot"));
    return false;
  }
  const resume = document.getElementById("resume");
  if (!resume) {
    void appAlert("未找到简历编辑区");
    return false;
  }
  resume.setAttribute("data-layout", obj.layoutId);
  applyResumeSnapshotToDom(resume, obj);
  rebindResumeAfterLoad();
  return true;
}

export function downloadResumeJson(jsonText: string, filename?: string): void {
  const blob = new Blob([jsonText], { type: "application/json;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename ?? formatResumeDownloadFilename();
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 0);
}

export async function saveResumeToLocalStorage(): Promise<void> {
  const data = getResumeSnapshot();
  const normalized = normalizeSnapshotForPersistence(data);
  const downloadName = formatResumeDownloadFilename();
  const downloadText = JSON.stringify(normalized, null, 2);
  downloadResumeJson(downloadText, downloadName);

  const persist = tryPersistResumeSnapshotToLocalStorage(data);
  if (persist.ok) {
    await appAlert(`已保存到浏览器本地存储，并已下载 ${downloadName}`, { title: "保存成功" });
    return;
  }
  if (persist.reason === "quota") {
    await appAlert(
      `已下载 ${downloadName}，但简历体积（约 ${Math.ceil(
        estimateResumeStorageBytes(data) / 1024,
      )} KB）超过浏览器本地存储上限（约 ${CHROME_LOCAL_STORAGE_BUDGET_BYTES / 1024 / 1024} MB）。请保留 JSON 文件备份；可缩小头像后重试。`,
      { title: "本地存储未写入" },
    );
    return;
  }
  await appAlert(`已下载 ${downloadName}，但无法写入浏览器本地存储：${persist.message}`, {
    title: "本地存储未写入",
  });
}

export function parseResumeSnapshotJson(raw: string): ResumeSnapshot {
  const obj = JSON.parse(raw) as Partial<ResumeSnapshot> & { html?: string };
  if (!obj || typeof obj.html !== "string") {
    throw new Error("缺少 html 字段");
  }
  const version = typeof obj.version === "number" ? obj.version : 1;
  return {
    version,
    savedAt: obj.savedAt ?? null,
    html: obj.html,
    photo: typeof obj.photo === "string" ? obj.photo : "",
    layoutId: normalizeLayoutIdFromParsed(obj.layoutId, version),
  };
}

export async function loadResumeFromLocalStorage(): Promise<boolean> {
  const data = localStorage.getItem(RESUME_STORAGE_KEY);
  if (!data) {
    await appAlert(tApp("messages.noSavedContent"));
    return false;
  }
  try {
    const obj = parseResumeSnapshotJson(data);
    if (applyResumeSnapshot(obj)) {
      await appAlert(tApp("messages.loadedFromStorage"), { title: tApp("messages.loadSuccess") });
      return true;
    }
  } catch (err) {
    await appAlert(
      tApp("messages.parseJsonError", {
        message: err instanceof Error ? err.message : String(err),
      }),
    );
  }
  return false;
}

function resolveLocaleForDefault(storage: Storage = localStorage): UiLocale {
  return resolveUiLocale(storage);
}

export async function fetchDefaultResumeSnapshot(
  locale?: UiLocale,
  layoutId: ResumeLayoutId = "two",
): Promise<ResumeSnapshot> {
  const path = getDefaultResumePath(locale ?? resolveLocaleForDefault(), layoutId);
  const res = await fetch(path);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const obj = (await res.json()) as ResumeSnapshot;
  return parseResumeSnapshotJson(JSON.stringify(obj));
}

export async function resetToDefaultResume(
  layoutId: ResumeLayoutId = "two",
): Promise<boolean> {
  if (
    !(await appConfirm(tApp("messages.resetConfirm"), {
      title: tApp("messages.resetTitle"),
      destructive: true,
      confirmLabel: tApp("messages.resetConfirmButton"),
    }))
  ) {
    return false;
  }
  try {
    const obj = await fetchDefaultResumeSnapshot(undefined, layoutId);
    if (applyResumeSnapshot(obj)) {
      localStorage.removeItem(RESUME_STORAGE_KEY);
      await appAlert(tApp("messages.resetSuccess"), { title: tApp("messages.resetSuccessTitle") });
      return true;
    }
  } catch (err) {
    await appAlert(
      tApp("messages.resetLoadError", {
        message: err instanceof Error ? err.message : String(err),
      }),
    );
  }
  return false;
}