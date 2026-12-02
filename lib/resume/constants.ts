import { tApp } from "@/lib/i18n/client";

export const RESUME_STORAGE_KEY = "resumeData";

/** Max raw image file size before base64 (Chrome localStorage ~5MB total budget). */
export const MAX_PROFILE_PHOTO_BYTES = 4 * 1024 * 1024;

export function profilePhotoFileSizeError(file: File): string | null {
  if (file.size <= MAX_PROFILE_PHOTO_BYTES) return null;
  const mb = (bytes: number) => (bytes / 1024 / 1024).toFixed(1);
  if (typeof window === "undefined") {
    return `Photo must be under 4MB (current ~${mb(file.size)}MB).`;
  }
  return tApp("messages.photoSizeError", { mb: mb(file.size) });
}
/** Legacy fallback; saves use {@link formatResumeDownloadFilename}. */
export const RESUME_JSON_FILENAME = "resume.json";
export const DEFAULT_RESUME_JSON_PATH = "/default-resume.json";

/** `resume-YYYYMMDDHHmmss.json` in local time. */
export function formatResumeDownloadFilename(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const stamp =
    `${date.getFullYear()}` +
    `${pad(date.getMonth() + 1)}` +
    `${pad(date.getDate())}` +
    `${pad(date.getHours())}` +
    `${pad(date.getMinutes())}` +
    `${pad(date.getSeconds())}`;
  return `resume-${stamp}.json`;
}