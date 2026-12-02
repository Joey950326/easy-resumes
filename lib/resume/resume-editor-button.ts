import { buttonVariants } from "@/components/ui/button";
import { JOB_DRAG_GRIP_ICON } from "@/lib/resume/job-drag-grip-icon";
import { cn } from "@/lib/utils";

export type ResumeAddButtonSurface = "main" | "desc" | "sidebar";

/** shadcn Button class strings for resume editor chrome (hidden on export/print). */
export function resumeAddButtonClass(
  surface: ResumeAddButtonSurface = "main",
  extra?: string,
): string {
  return cn(
    buttonVariants({ variant: "outline", size: "sm" }),
    "resume-editor-btn",
    surface === "sidebar" && "resume-editor-btn--sidebar add-contact-tag",
    surface === "desc" && "add-job-desc-btn",
    "add-btn",
    extra,
  );
}

export function resumeDestroyButtonClass(extra?: string): string {
  return cn(
    buttonVariants({ variant: "ghost", size: "icon" }),
    "resume-editor-btn resume-editor-btn--icon text-destructive hover:text-destructive",
    "delete-row-hint row-action-hint",
    extra,
  );
}

export function resumeEditUrlButtonClass(extra?: string): string {
  return cn(
    buttonVariants({ variant: "ghost", size: "icon" }),
    "resume-editor-btn resume-editor-btn--icon",
    "edit-url-hint row-action-hint",
    extra,
  );
}

export function resumeDragHandleClass(extra?: string): string {
  return cn(
    buttonVariants({ variant: "ghost", size: "icon" }),
    "resume-editor-btn resume-editor-btn--icon text-muted-foreground hover:text-muted-foreground",
    "job-drag-handle row-action-hint",
    extra,
  );
}

export function ensureNativeButton(el: Element): HTMLButtonElement {
  if (el instanceof HTMLButtonElement) return el;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = el.className;
  if (el instanceof HTMLElement) {
    btn.title = el.title;
    const ariaLabel = el.getAttribute("aria-label");
    if (ariaLabel) btn.setAttribute("aria-label", ariaLabel);
    btn.innerHTML = el.innerHTML;
    if (!btn.textContent?.trim() && el.textContent) {
      btn.textContent = el.textContent;
    }
  }
  el.replaceWith(btn);
  return btn;
}

export function normalizeResumeEditorChrome(): void {
  const contactBtn = document.getElementById("addContactTagBtn");
  if (contactBtn) {
    const btn = ensureNativeButton(contactBtn);
    btn.className = resumeAddButtonClass("sidebar");
    if (!btn.id) btn.id = "addContactTagBtn";
  }

  document.querySelectorAll(".main-content > .add-btn").forEach((el) => {
    const btn = ensureNativeButton(el);
    if (btn.classList.contains("add-job-desc-btn")) return;
    btn.className = resumeAddButtonClass("main");
  });

  document.querySelectorAll(".add-job-desc-btn").forEach((el) => {
    const btn = ensureNativeButton(el);
    btn.className = resumeAddButtonClass("desc");
  });

  document.querySelectorAll(".sidebar .add-education-btn").forEach((el) => {
    const btn = ensureNativeButton(el);
    btn.className = resumeAddButtonClass("sidebar", "add-education-btn");
    if (!btn.textContent?.trim()) btn.textContent = "+ 增加教育经历";
  });

  document
    .querySelectorAll(
      ".delete-row-hint, .delete-job-hint, .delete-job-date-hint, .delete-job-header-hint, .delete-job-desc-hint, .delete-skill-group-hint, .delete-education-hint, .delete-photo-hint",
    )
    .forEach((el) => {
      const extra = Array.from(el.classList)
        .filter((c) =>
          [
            "delete-job-hint",
            "delete-job-date-hint",
            "delete-job-header-hint",
            "delete-job-desc-hint",
            "delete-skill-group-hint",
            "delete-education-hint",
            "delete-photo-hint",
          ].includes(c),
        )
        .join(" ");
      const btn = ensureNativeButton(el);
      btn.className = resumeDestroyButtonClass(extra);
    });

  document.querySelectorAll(".edit-url-hint").forEach((el) => {
    const btn = ensureNativeButton(el);
    btn.className = resumeEditUrlButtonClass();
    if (!btn.textContent?.trim()) btn.textContent = "✏️";
  });

  document.querySelectorAll(".job-drag-handle").forEach((el) => {
    const btn = ensureNativeButton(el);
    btn.className = resumeDragHandleClass();
    if (!btn.querySelector("svg")) {
      btn.innerHTML = JOB_DRAG_GRIP_ICON;
    }
  });
}