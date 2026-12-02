import { tApp } from "@/lib/i18n/client";

const DRAG_HANDLE = ".job-drag-handle";
const DELETE_SELECTORS = [
  [".delete-photo-hint", "dom.deletePhoto"],
  [".delete-job-hint", "dom.deleteJob"],
  [".delete-job-date-hint", "dom.deleteJobDate"],
  [".delete-job-header-hint", "dom.deleteJobHeader"],
  [".delete-job-desc-hint", "dom.deleteDesc"],
  [".delete-skill-group-hint", "dom.deleteSkillGroup"],
  [".delete-education-hint", "dom.deleteEducation"],
  [".delete-contact-hint", "dom.deleteRow"],
] as const;

function applyTitle(el: Element, key: string) {
  const text = tApp(key);
  if (el instanceof HTMLElement) {
    el.title = text;
    el.setAttribute("aria-label", text);
  }
}

export function refreshEditorChromeInDom(): void {
  const root = document.getElementById("resume");
  if (!root) return;

  for (const handle of root.querySelectorAll(DRAG_HANDLE)) {
    const parent = handle.closest(".job-item, .skill-group, .education-item");
    if (parent?.classList.contains("skill-group")) {
      applyTitle(handle, "dom.dragSkillGroup");
    } else if (parent?.classList.contains("education-item")) {
      applyTitle(handle, "dom.dragEducation");
    } else {
      applyTitle(handle, "dom.dragExperience");
    }
  }

  for (const [sel, key] of DELETE_SELECTORS) {
    for (const el of root.querySelectorAll(sel)) {
      applyTitle(el, key);
    }
  }

  const addMore = tApp("dom.addMore");
  const addExperience = tApp("dom.addExperience");
  const addSkill = tApp("dom.addSkillGroup");
  const addEducation = tApp("dom.addEducation");

  for (const btn of root.querySelectorAll<HTMLButtonElement>(".add-job-desc-btn.add-btn")) {
    btn.textContent = addMore;
  }

  for (const btn of root.querySelectorAll<HTMLButtonElement>(".add-btn")) {
    const text = btn.textContent?.trim() ?? "";
    if (text.includes("工作经历") || text.includes("work experience")) {
      btn.textContent = addExperience;
    } else if (text.includes("专业") || text.toLowerCase().includes("skill")) {
      btn.textContent = addSkill;
    } else if (text.includes("教育") || text.toLowerCase().includes("education")) {
      btn.textContent = addEducation;
    }
  }

  for (const btn of root.querySelectorAll<HTMLButtonElement>(".add-education-btn")) {
    btn.textContent = addEducation;
  }

  const placeholder = document.getElementById("photoPlaceholder");
  if (placeholder) {
    placeholder.innerHTML = `${tApp("dom.photoPlaceholderLine1")}<br>${tApp("dom.photoPlaceholderLine2")}<br>${tApp("dom.photoPlaceholderLine3")}`;
  }
}