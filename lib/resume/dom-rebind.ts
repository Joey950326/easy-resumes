/** Legacy DOM ensure/rebind helpers (ported from index.html) for snapshot apply. */

import Sortable from "sortablejs";

import { profilePhotoFileSizeError } from "@/lib/resume/constants";
import { JOB_DRAG_SORT_ICON } from "@/lib/resume/job-drag-grip-icon";
import {
  normalizeResumeEditorChrome,
  resumeAddButtonClass,
  resumeDestroyButtonClass,
  resumeDragHandleClass,
  resumeEditUrlButtonClass,
} from "@/lib/resume/resume-editor-button";
import { appAlert } from "@/lib/ui/app-messages";

const GITHUB_MARK_ICON =
  '<svg class="contact-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.13-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.54.82 1.25.82 2.13 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>';

const DELETE_MINUS_ICON =
  '<svg class="delete-minus-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.25"/><path d="M5 8h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

const DELETE_JOB_X_ICON =
  '<svg class="delete-job-x-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.25"/><path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

const EXPERIENCE_DRAG_TITLE = "拖动调整工作经历顺序";
const SKILL_GROUP_DRAG_TITLE = "拖动调整专业模块顺序";
const EDUCATION_ITEM_DRAG_TITLE = "拖动调整教育经历顺序";

let experienceSortable: Sortable | null = null;
let skillGroupsSortable: Sortable | null = null;
let educationSortable: Sortable | null = null;

/** Color emoji, same rendering path as the phone icon. SVG busts sit high in the PDF raster. */
const EMPLOYMENT_STATUS_ICON = "💼";

type ContactPreset = {
  icon?: string;
  iconHtml?: string;
  iconClass?: string;
  iconText?: string;
  label: string;
  href: string;
};

const CONTACT_TAG_PRESETS: Record<string, ContactPreset> = {
  website: { icon: "🌐", label: "个人网站", href: "https://yourwebsite.com" },
  github: {
    iconHtml: GITHUB_MARK_ICON,
    label: "GitHub",
    href: "https://github.com/yourname",
  },
  leetcode: { icon: "💻", label: "LeetCode", href: "https://leetcode.com/u/yourname" },
  linkedin: {
    iconClass: "linkedin-mark",
    iconText: "in",
    label: "LinkedIn",
    href: "https://linkedin.com/in/yourname",
  },
  upwork: {
    iconClass: "upwork-mark",
    iconText: "U",
    label: "Upwork",
    href: "https://www.upwork.com/freelancers/~yourid",
  },
};

let contactTagOutsideCloseBound = false;
let contactDocumentListenersBound = false;

/** Saved snapshot HTML keeps data-*-bound attrs but drops JS handlers — clear before rebind. */
function clearResumeControlBindingMarkers(root: ParentNode): void {
  root.querySelectorAll("*").forEach((node) => {
    if (!(node instanceof HTMLElement)) return;
    for (const key of Object.keys(node.dataset)) {
      if (key.endsWith("Bound")) {
        delete node.dataset[key];
      }
    }
  });
}

export function applyResumeSnapshotToDom(
  resume: HTMLElement,
  obj: { html: string; photo?: string }
): void {
  resume.innerHTML = obj.html;
  clearResumeControlBindingMarkers(resume);
  let img = document.getElementById("photoImg") as HTMLImageElement | null;
  const ph = document.getElementById("photoPlaceholder");
  if (obj.photo && obj.photo.startsWith("data:")) {
    if (!img) {
      const photoBox = resume.querySelector(".photo-box");
      if (photoBox) {
        img = document.createElement("img");
        img.id = "photoImg";
        img.alt = "";
        photoBox.insertBefore(img, photoBox.firstChild);
      }
    }
    if (img) {
      img.src = obj.photo;
      img.style.display = "block";
      if (ph) ph.style.display = "none";
    }
  } else if (img && ph && !img.getAttribute("src")) {
    img.style.display = "none";
    ph.style.display = "";
  }
}

function setDeleteRowIcon(el: HTMLElement): void {
  el.innerHTML = DELETE_MINUS_ICON;
}

function setDeleteJobIcon(el: HTMLElement): void {
  el.innerHTML = DELETE_JOB_X_ICON;
}

/** Browsers spellcheck English tokens in mixed CN/EN resumes (e.g. Redis, Nest.js). */
function disableResumeSpellcheck(): void {
  document.querySelectorAll("#resume-container [contenteditable]").forEach((el) => {
    if (el instanceof HTMLElement) {
      el.spellcheck = false;
    }
  });
}

function ensureSidebarBackground(resume: HTMLElement | null): void {
  if (!resume || resume.querySelector(".resume-sidebar-bg")) return;
  const bg = document.createElement("div");
  bg.className = "resume-sidebar-bg";
  bg.setAttribute("aria-hidden", "true");
  resume.insertBefore(bg, resume.firstChild);
}

export function handlePhoto(input: HTMLInputElement): void {
  const file = input.files?.[0];
  if (!file) return;
  const sizeError = profilePhotoFileSizeError(file);
  if (sizeError) {
    void appAlert(sizeError, { title: "头像过大" });
    input.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = function (e) {
    const result = e.target?.result;
    if (typeof result !== "string") return;
    let img = document.getElementById("photoImg") as HTMLImageElement | null;
    if (!img) {
      const box = document.querySelector(".photo-box");
      if (box) {
        img = document.createElement("img");
        img.id = "photoImg";
        img.alt = "";
        box.insertBefore(img, box.firstChild);
      }
    }
    const ph = document.getElementById("photoPlaceholder");
    if (img) {
      img.src = result;
      img.style.display = "block";
    }
    if (ph) ph.style.display = "none";
    updatePhotoDeleteHintVisibility();
  };
  reader.readAsDataURL(file);
}

function profilePhotoIsSet(): boolean {
  const img = document.getElementById("photoImg") as HTMLImageElement | null;
  if (!img || img.style.display === "none") return false;
  const src = img.getAttribute("src") || img.src;
  return Boolean(src && src.startsWith("data:"));
}

export function clearProfilePhoto(): void {
  const img = document.getElementById("photoImg") as HTMLImageElement | null;
  const ph = document.getElementById("photoPlaceholder");
  const input = document.getElementById("photoInput") as HTMLInputElement | null;
  if (img) {
    img.removeAttribute("src");
    img.src = "";
    img.style.display = "none";
  }
  if (ph) ph.style.display = "";
  if (input) input.value = "";
  updatePhotoDeleteHintVisibility();
}

function ensurePhotoBoxWrap(box: HTMLElement): HTMLElement {
  const existing = box.parentElement;
  if (existing?.classList.contains("photo-box-wrap")) {
    return existing;
  }

  const wrap = document.createElement("div");
  wrap.className = "photo-box-wrap";
  box.parentElement?.insertBefore(wrap, box);
  wrap.appendChild(box);

  const strayDel = box.querySelector(".delete-photo-hint");
  if (strayDel) wrap.appendChild(strayDel);

  return wrap;
}

function updatePhotoDeleteHintVisibility(): void {
  const box = document.querySelector(".photo-box");
  const wrap = box?.closest(".photo-box-wrap");
  const del = wrap?.querySelector(":scope > .delete-photo-hint") as HTMLElement | null;
  const hasPhoto = profilePhotoIsSet();
  if (box instanceof HTMLElement) {
    box.classList.toggle("has-photo", hasPhoto);
  }
  if (wrap instanceof HTMLElement) {
    wrap.classList.toggle("has-photo", hasPhoto);
  }
  if (del) {
    del.hidden = !hasPhoto;
  }
}

function ensurePhotoDeleteHint(): void {
  const box = document.querySelector(".photo-box") as HTMLElement | null;
  if (!box) return;

  const wrap = ensurePhotoBoxWrap(box);

  let del = wrap.querySelector(":scope > .delete-photo-hint") as HTMLButtonElement | null;
  if (!del) {
    del = document.createElement("button");
    del.type = "button";
    del.className = resumeDestroyButtonClass("delete-photo-hint");
    del.title = "删除头像";
    del.setAttribute("aria-label", "删除头像");
    wrap.appendChild(del);
  }
  setDeleteJobIcon(del);
  del.onclick = function (ev) {
    ev.stopPropagation();
    ev.preventDefault();
    clearProfilePhoto();
  };
  updatePhotoDeleteHintVisibility();
}

function bindPhotoUpload(): void {
  const photoBox = document.querySelector(".photo-box") as HTMLElement | null;
  const input = document.getElementById("photoInput") as HTMLInputElement | null;
  if (photoBox) {
    photoBox.onclick = () => input?.click();
  }
  if (input && input.dataset.photoBound !== "1") {
    input.dataset.photoBound = "1";
    input.onchange = function () {
      handlePhoto(input);
    };
  }
  ensurePhotoDeleteHint();
}

function bindDeleteJobHint(del: HTMLElement, item: Element): void {
  setDeleteJobIcon(del);
  del.title = "删除此工作经历";
  del.setAttribute("aria-label", "删除此工作经历");
  del.onclick = function (ev) {
    ev.stopPropagation();
    ev.preventDefault();
    const list = document.getElementById("experience-list");
    if (!list) return;
    if (list.querySelectorAll(".job-item").length <= 1) {
      void appAlert("至少保留一条工作经历");
      return;
    }
    item.remove();
  };
}

function bindDeleteJobDateHint(del: HTMLButtonElement, row: Element): void {
  setDeleteRowIcon(del);
  del.title = "删除时间行";
  del.setAttribute("aria-label", "删除时间行");
  del.onclick = function (ev) {
    ev.stopPropagation();
    ev.preventDefault();
    row.remove();
  };
}

function ensureJobDateControls(): void {
  document.querySelectorAll("#experience-list .job-item").forEach((item) => {
    let row = item.querySelector(".job-date-row") as HTMLElement | null;
    let date = item.querySelector(".job-date");
    if (!date && !row) return;

    if (!row) {
      row = document.createElement("div");
      row.className = "job-date-row";
      const jobDate = item.querySelector(".job-date");
      if (!jobDate) return;
      item.insertBefore(row, jobDate);
      row.appendChild(jobDate);
    }

    let del = row.querySelector(".delete-job-date-hint") as HTMLButtonElement | null;
    if (!del) {
      del = document.createElement("button");
      del.type = "button";
      del.className = resumeDestroyButtonClass("delete-job-date-hint");
      row.appendChild(del);
    } else {
      del.className = resumeDestroyButtonClass("delete-job-date-hint");
      row.appendChild(del);
    }
    bindDeleteJobDateHint(del, row);
  });
}

function bindDeleteJobHeaderHint(del: HTMLButtonElement, header: Element): void {
  setDeleteRowIcon(del);
  del.title = "删除职位与公司行";
  del.setAttribute("aria-label", "删除职位与公司行");
  del.onclick = function (ev) {
    ev.stopPropagation();
    ev.preventDefault();
    header.remove();
  };
}

function ensureJobHeaderControls(): void {
  document.querySelectorAll("#experience-list .job-item .job-header").forEach((header) => {
    let del = header.querySelector(".delete-job-header-hint") as HTMLButtonElement | null;
    if (!del) {
      del = document.createElement("button");
      del.type = "button";
      del.className = resumeDestroyButtonClass("delete-job-header-hint");
      header.appendChild(del);
    } else {
      del.className = resumeDestroyButtonClass("delete-job-header-hint");
    }
    bindDeleteJobHeaderHint(del, header);
  });
}

function ensureExperienceDeleteHints(): void {
  document.querySelectorAll("#experience-list .job-item").forEach((item) => {
    let del = item.querySelector(".delete-job-hint") as HTMLButtonElement | null;
    if (!del) {
      del = document.createElement("button");
      del.type = "button";
      del.className = resumeDestroyButtonClass("delete-job-hint");
      item.insertBefore(del, item.firstChild);
    }
    bindDeleteJobHint(del, item);
  });
}

function bindReorderDragHandle(handle: HTMLButtonElement, title: string): void {
  handle.className = resumeDragHandleClass();
  handle.title = title;
  handle.setAttribute("aria-label", title);
  handle.innerHTML = JOB_DRAG_SORT_ICON;
}

function bindExperienceDragHandle(handle: HTMLButtonElement): void {
  bindReorderDragHandle(handle, EXPERIENCE_DRAG_TITLE);
}

function ensureExperienceDragHandles(): void {
  document.querySelectorAll("#experience-list .job-item").forEach((item) => {
    let handle = item.querySelector(".job-drag-handle") as HTMLButtonElement | null;
    if (!handle) {
      handle = document.createElement("button");
      handle.type = "button";
      item.insertBefore(handle, item.firstChild);
    }
    bindExperienceDragHandle(handle);
  });
}

function bindExperienceSortable(): void {
  const list = document.getElementById("experience-list");
  if (!list) return;
  if (experienceSortable) {
    experienceSortable.destroy();
    experienceSortable = null;
  }
  experienceSortable = Sortable.create(list, {
    animation: 150,
    handle: ".job-drag-handle",
    draggable: ".job-item",
    ghostClass: "job-item--sortable-ghost",
  });
}

function addJobDescRow(ul: HTMLUListElement, text?: string): void {
  const li = document.createElement("li");
  li.className = "job-desc-row";
  const span = document.createElement("span");
  span.className = "job-desc-text";
  span.contentEditable = "true";
  span.textContent = text || "工作内容描述";
  li.appendChild(span);
  ul.appendChild(li);
}

function parseLineHeightPx(el: HTMLElement): number {
  const cs = getComputedStyle(el);
  const fontSize = parseFloat(cs.fontSize) || 14;
  const lh = cs.lineHeight;
  if (lh === "normal") return fontSize * 1.2;
  const parsed = parseFloat(lh);
  return Number.isFinite(parsed) ? parsed : fontSize * 1.3;
}

function syncJobDescRowWrapState(row: Element): void {
  if (!(row instanceof HTMLElement)) return;
  const text = row.querySelector(".job-desc-text");
  if (!(text instanceof HTMLElement)) {
    row.classList.remove("job-desc-row--multiline");
    return;
  }
  const linePx = parseLineHeightPx(text);
  const multiline = text.scrollHeight > Math.ceil(linePx * 1.25);
  row.classList.toggle("job-desc-row--multiline", multiline);
}

function bindJobDescRowWrapSync(row: Element): void {
  if (!(row instanceof HTMLElement)) return;
  syncJobDescRowWrapState(row);
  if (row.dataset.jobDescWrapBound === "1") return;
  row.dataset.jobDescWrapBound = "1";
  const text = row.querySelector(".job-desc-text");
  if (!(text instanceof HTMLElement)) return;
  const refresh = () => syncJobDescRowWrapState(row);
  text.addEventListener("input", refresh);
  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(refresh);
    ro.observe(text);
  }
}

function bindDeleteJobDescHint(del: HTMLElement, row: Element, ul: HTMLUListElement): void {
  setDeleteRowIcon(del);
  del.title = "删除此行描述";
  del.setAttribute("aria-label", "删除此行描述");
  del.onclick = function (ev) {
    ev.stopPropagation();
    ev.preventDefault();
    if (ul.querySelectorAll(".job-desc-row").length <= 1) {
      void appAlert("至少保留一条项目描述");
      return;
    }
    row.remove();
  };
}

function normalizeJobDescList(ul: HTMLUListElement): void {
  Array.from(ul.children).forEach((li) => {
    if (li.classList.contains("job-desc-row")) return;
    const text = li.textContent?.trim() || "工作内容描述";
    li.className = "job-desc-row";
    li.innerHTML = "";
    const span = document.createElement("span");
    span.className = "job-desc-text";
    span.contentEditable = "true";
    span.textContent = text;
    li.appendChild(span);
  });
}

function ensureProjectIntro(jobItem: Element): void {
  const projectName = jobItem.querySelector(".project-name");
  if (!projectName) return;
  let intro = jobItem.querySelector(".project-intro");
  if (!intro) {
    intro = document.createElement("div");
    intro.className = "project-intro";
    intro.setAttribute("contenteditable", "true");
    intro.textContent = "项目简介";
    projectName.insertAdjacentElement("afterend", intro);
  } else if (!intro.getAttribute("contenteditable")) {
    intro.setAttribute("contenteditable", "true");
  }
  if (intro instanceof HTMLElement) {
    intro.style.textAlign = "left";
  }
}

function ensureJobDescControls(): void {
  ensureJobDateControls();
  ensureJobHeaderControls();
  document.querySelectorAll("#experience-list .job-item").forEach((jobItem) => {
    ensureProjectIntro(jobItem);
    let ul = jobItem.querySelector("ul") as HTMLUListElement | null;
    if (!ul) {
      ul = document.createElement("ul");
      ul.className = "job-desc-list";
      const addBtnRef = jobItem.querySelector(".add-job-desc-btn");
      if (addBtnRef) jobItem.insertBefore(ul, addBtnRef);
      else jobItem.appendChild(ul);
    }
    ul.classList.add("job-desc-list");
    normalizeJobDescList(ul);
    if (!ul.querySelector(".job-desc-row")) {
      addJobDescRow(ul, "工作内容描述");
    }

    ul.querySelectorAll(".job-desc-row").forEach((row) => {
      let del = row.querySelector(".delete-job-desc-hint") as HTMLButtonElement | null;
      if (!del) {
        del = document.createElement("button");
        del.type = "button";
        del.className = resumeDestroyButtonClass("delete-job-desc-hint");
        row.appendChild(del);
      }
      bindDeleteJobDescHint(del, row, ul!);
      bindJobDescRowWrapSync(row);
    });

    let addBtn = jobItem.querySelector(".add-job-desc-btn") as HTMLButtonElement | null;
    if (!addBtn) {
      addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = resumeAddButtonClass("desc");
      addBtn.textContent = "+ 增加";
      jobItem.appendChild(addBtn);
    }
    addBtn.className = resumeAddButtonClass("desc");
    addBtn.textContent = "+ 增加";
    addBtn.onclick = function (ev) {
      ev.preventDefault();
      addJobDescRow(ul!, "工作内容描述");
      ensureJobDescControls();
    };
  });
  disableResumeSpellcheck();
}

export function addExperience(): void {
  const list = document.getElementById("experience-list");
  if (!list) return;
  const div = document.createElement("div");
  div.className = "job-item";
  div.innerHTML = `
    <button type="button" class="job-drag-handle row-action-hint" title="${EXPERIENCE_DRAG_TITLE}" aria-label="${EXPERIENCE_DRAG_TITLE}">${JOB_DRAG_SORT_ICON}</button>
    <button type="button" class="delete-job-hint delete-row-hint row-action-hint" title="删除此工作经历" aria-label="删除此工作经历"></button>
    <div class="job-date-row">
      <div class="job-date" contenteditable="true">开始时间 - 结束时间</div>
      <button type="button" class="delete-job-date-hint delete-row-hint row-action-hint" title="删除时间行" aria-label="删除时间行"></button>
    </div>
    <div class="job-header">
      <span class="job-title" contenteditable="true">职位名称</span>
      <span class="job-company" contenteditable="true">公司名称 - 城市</span>
      <button type="button" class="delete-job-header-hint delete-row-hint row-action-hint" title="删除职位与公司行" aria-label="删除职位与公司行"></button>
    </div>
    <div class="project-name" contenteditable="true">项目名称</div>
    <div class="project-intro" contenteditable="true">项目简介</div>
    <ul class="job-desc-list">
      <li class="job-desc-row"><span class="job-desc-text" contenteditable="true">工作内容描述 1</span></li>
      <li class="job-desc-row"><span class="job-desc-text" contenteditable="true">工作内容描述 2</span></li>
    </ul>
    <button type="button" class="add-job-desc-btn add-btn">+ 增加</button>
  `;
  list.appendChild(div);
  ensureExperienceDragHandles();
  ensureExperienceDeleteHints();
  ensureJobDescControls();
  bindExperienceSortable();
}

function bindDeleteSkillGroupHint(del: HTMLElement, group: Element): void {
  setDeleteJobIcon(del);
  del.title = "删除此专业";
  del.setAttribute("aria-label", "删除此专业");
  del.onclick = function (ev) {
    ev.stopPropagation();
    ev.preventDefault();
    const groups = document.getElementById("skill-groups");
    if (!groups || groups.querySelectorAll(".skill-group").length <= 1) {
      void appAlert("至少保留一个专业模块");
      return;
    }
    group.remove();
  };
}

function ensureDescBlockControls(
  block: Element,
  options: {
    deleteGroupSelector: string;
    onDeleteGroup: (del: HTMLElement, block: Element) => void;
    defaultLineText: string;
    afterLineAdd: () => void;
  }
): void {
  const groupDel = block.querySelector(options.deleteGroupSelector) as HTMLElement | null;
  if (groupDel) {
    options.onDeleteGroup(groupDel, block);
  }

  let ul = block.querySelector("ul.job-desc-list") as HTMLUListElement | null;
  if (!ul) {
    ul = document.createElement("ul");
    ul.className = "job-desc-list";
    const addBtnRef = block.querySelector(".add-job-desc-btn");
    if (addBtnRef) block.insertBefore(ul, addBtnRef);
    else block.appendChild(ul);
  }
  normalizeJobDescList(ul);
  if (!ul.querySelector(".job-desc-row")) {
    addJobDescRow(ul, options.defaultLineText);
  }

  ul.querySelectorAll(".job-desc-row").forEach((row) => {
    let del = row.querySelector(".delete-job-desc-hint") as HTMLButtonElement | null;
    if (!del) {
      del = document.createElement("button");
      del.type = "button";
      del.className = resumeDestroyButtonClass("delete-job-desc-hint");
      row.appendChild(del);
    }
    bindDeleteJobDescHint(del, row, ul!);
    bindJobDescRowWrapSync(row);
  });

  let addBtn = block.querySelector(".add-job-desc-btn") as HTMLButtonElement | null;
  if (!addBtn) {
    addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = resumeAddButtonClass("desc");
    addBtn.textContent = "+ 增加";
    block.appendChild(addBtn);
  }
  addBtn.className = resumeAddButtonClass("desc");
  addBtn.textContent = "+ 增加";
  addBtn.onclick = function (ev) {
    ev.preventDefault();
    addJobDescRow(ul!, options.defaultLineText);
    options.afterLineAdd();
  };
}

function migrateLegacySkills(): void {
  const skills = document.getElementById("skills");
  if (!skills || document.getElementById("skill-groups")) return;

  const oldP = skills.querySelector(":scope > p");
  const oldUl = skills.querySelector(":scope > ul");
  if (!oldP && !oldUl) return;

  const groups = document.createElement("div");
  groups.id = "skill-groups";
  const group = document.createElement("div");
  group.className = "skill-group";

  const major = document.createElement("div");
  major.className = "skill-major";
  major.contentEditable = "true";
  major.textContent = oldP ? oldP.textContent?.trim() || "专业技能" : "专业技能";

  const ul = document.createElement("ul");
  ul.className = "job-desc-list";
  if (oldUl) {
    oldUl.querySelectorAll("li").forEach((li) => {
      addJobDescRow(ul, li.textContent?.trim() || "技能描述");
    });
  }
  if (!ul.querySelector(".job-desc-row")) {
    addJobDescRow(ul, "技能描述");
  }

  group.appendChild(major);
  group.appendChild(ul);
  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = resumeAddButtonClass("desc");
  addBtn.textContent = "+ 增加";
  group.appendChild(addBtn);
  groups.appendChild(group);

  oldP?.remove();
  oldUl?.remove();
  skills.appendChild(groups);
  ensureSkillGroupControls();
}

function ensureSkillGroupHeader(group: Element): void {
  let header = group.querySelector(":scope > .skill-group-header");
  const major = group.querySelector(".skill-major");
  if (!major) return;

  if (!header) {
    header = document.createElement("div");
    header.className = "skill-group-header";
    const anchor = group.querySelector("ul.job-desc-list, .add-job-desc-btn");
    if (anchor) group.insertBefore(header, anchor);
    else group.appendChild(header);
  }

  if (major.parentElement !== header) {
    header.appendChild(major);
  }
}

function bindSkillGroupDragHandle(handle: HTMLButtonElement): void {
  bindReorderDragHandle(handle, SKILL_GROUP_DRAG_TITLE);
}

function ensureSkillGroupDragHandles(): void {
  document.querySelectorAll("#skill-groups .skill-group").forEach((group) => {
    let handle = group.querySelector(":scope > .job-drag-handle") as HTMLButtonElement | null;
    if (!handle) {
      handle = document.createElement("button");
      handle.type = "button";
      group.insertBefore(handle, group.firstChild);
    }
    bindSkillGroupDragHandle(handle);
  });
}

function ensureSkillGroupBlockDeleteHints(): void {
  document.querySelectorAll("#skill-groups .skill-group").forEach((group) => {
    let del = group.querySelector(":scope > .delete-skill-group-hint") as HTMLButtonElement | null;
    if (!del) {
      const inHeader = group.querySelector(
        ".skill-group-header .delete-skill-group-hint",
      ) as HTMLButtonElement | null;
      del =
        inHeader ??
        (() => {
          const btn = document.createElement("button");
          btn.type = "button";
          return btn;
        })();
    }
    del.className = resumeDestroyButtonClass("delete-skill-group-hint");
    const handle = group.querySelector(":scope > .job-drag-handle");
    if (handle) {
      if (del.previousElementSibling !== handle) {
        handle.insertAdjacentElement("afterend", del);
      }
    } else if (del.parentElement !== group) {
      group.insertBefore(del, group.firstChild);
    }
    bindDeleteSkillGroupHint(del, group);
  });
}

function bindSkillGroupsSortable(): void {
  const list = document.getElementById("skill-groups");
  if (!list) return;
  if (skillGroupsSortable) {
    skillGroupsSortable.destroy();
    skillGroupsSortable = null;
  }
  skillGroupsSortable = Sortable.create(list, {
    animation: 150,
    handle: ".job-drag-handle",
    draggable: ".skill-group",
    ghostClass: "skill-group--sortable-ghost",
  });
}

function ensureSkillGroupControls(): void {
  migrateLegacySkills();
  const groups = document.getElementById("skill-groups");
  if (!groups) return;

  groups.querySelectorAll(".skill-group").forEach((group) => {
    let major = group.querySelector(".skill-major");
    if (!major) {
      major = document.createElement("div");
      major.className = "skill-major";
      major.setAttribute("contenteditable", "true");
      major.textContent = "专业名称";
      const ul = group.querySelector("ul");
      if (ul) group.insertBefore(major, ul);
      else group.insertBefore(major, group.firstChild);
    }

    ensureSkillGroupHeader(group);
  });
  ensureSkillGroupDragHandles();
  ensureSkillGroupBlockDeleteHints();
  groups.querySelectorAll(".skill-group").forEach((group) => {
    ensureDescBlockControls(group, {
      deleteGroupSelector: ":scope > .delete-skill-group-hint",
      onDeleteGroup: bindDeleteSkillGroupHint,
      defaultLineText: "技能描述",
      afterLineAdd: ensureSkillGroupControls,
    });
  });
  bindSkillGroupsSortable();
  disableResumeSpellcheck();
}

function migrateLegacyEducation(): void {
  const sidebar = document.querySelector(".sidebar");
  if (!sidebar) return;
  const heading = [...sidebar.querySelectorAll("h3")].find(
    (h) => h.textContent?.trim() === "教育经历",
  );
  if (!heading) return;

  let list = document.getElementById("education-list");
  const legacyParagraphs: HTMLParagraphElement[] = [];
  let sib = heading.nextElementSibling;
  while (sib && sib.tagName === "P") {
    legacyParagraphs.push(sib as HTMLParagraphElement);
    sib = sib.nextElementSibling;
  }

  if (!list) {
    list = document.createElement("div");
    list.id = "education-list";
    heading.insertAdjacentElement("afterend", list);
  }

  if (list.children.length === 0 && legacyParagraphs.length > 0) {
    const item = document.createElement("div");
    item.className = "education-item";
    legacyParagraphs.forEach((p, index) => {
      if (index === 1 && !p.classList.contains("edu-school")) {
        p.classList.add("edu-school");
      }
      if (index === 2) {
        p.classList.add("edu-period");
        if (!p.getAttribute("style")?.includes("color")) {
          p.style.color = "#ddd";
        }
      }
      item.appendChild(p);
    });
    list.appendChild(item);
  }
}

function bindDeleteEducationHint(del: HTMLElement, item: Element): void {
  setDeleteJobIcon(del);
  del.title = "删除此教育经历";
  del.setAttribute("aria-label", "删除此教育经历");
  del.onclick = function (ev) {
    ev.stopPropagation();
    ev.preventDefault();
    const list = document.getElementById("education-list");
    if (!list || list.querySelectorAll(".education-item").length <= 1) {
      void appAlert("至少保留一条教育经历");
      return;
    }
    item.remove();
  };
}

function ensureEducationItemHeader(item: Element): void {
  let header = item.querySelector(":scope > .education-item-header");
  let title = item.querySelector(".edu-title");

  if (!title) {
    title = document.createElement("p");
    title.className = "edu-title";
    title.setAttribute("contenteditable", "true");
    title.textContent = "学历";
    const school = item.querySelector(".edu-school");
    if (school) item.insertBefore(title, school);
    else item.prepend(title);
  }

  if (!header) {
    header = document.createElement("div");
    header.className = "education-item-header";
    const anchor = item.querySelector(".edu-school, .edu-period");
    if (anchor) item.insertBefore(header, anchor);
    else item.appendChild(header);
  }

  if (title.parentElement !== header) {
    header.appendChild(title);
  }
}

function bindEducationDragHandle(handle: HTMLButtonElement): void {
  bindReorderDragHandle(handle, EDUCATION_ITEM_DRAG_TITLE);
}

function ensureEducationDragHandles(): void {
  document.querySelectorAll("#education-list .education-item").forEach((item) => {
    let handle = item.querySelector(":scope > .job-drag-handle") as HTMLButtonElement | null;
    if (!handle) {
      handle = document.createElement("button");
      handle.type = "button";
      item.insertBefore(handle, item.firstChild);
    }
    bindEducationDragHandle(handle);
  });
}

function ensureEducationBlockDeleteHints(): void {
  document.querySelectorAll("#education-list .education-item").forEach((item) => {
    let del = item.querySelector(":scope > .delete-education-hint") as HTMLButtonElement | null;
    if (!del) {
      const inHeader = item.querySelector(
        ".education-item-header .delete-education-hint",
      ) as HTMLButtonElement | null;
      del =
        inHeader ??
        (() => {
          const btn = document.createElement("button");
          btn.type = "button";
          return btn;
        })();
    }
    del.className = resumeDestroyButtonClass("delete-education-hint");
    const handle = item.querySelector(":scope > .job-drag-handle");
    if (handle) {
      if (del.previousElementSibling !== handle) {
        handle.insertAdjacentElement("afterend", del);
      }
    } else if (del.parentElement !== item) {
      item.insertBefore(del, item.firstChild);
    }
    bindDeleteEducationHint(del, item);
  });
}

function bindEducationSortable(): void {
  const list = document.getElementById("education-list");
  if (!list) return;
  if (educationSortable) {
    educationSortable.destroy();
    educationSortable = null;
  }
  educationSortable = Sortable.create(list, {
    animation: 150,
    handle: ".job-drag-handle",
    draggable: ".education-item",
    ghostClass: "education-item--sortable-ghost",
  });
}

function ensureEducationItems(): void {
  const list = document.getElementById("education-list");
  if (!list) return;

  list.querySelectorAll(".education-item").forEach((item) => {
    ensureEducationItemHeader(item);
  });
  ensureEducationDragHandles();
  ensureEducationBlockDeleteHints();
  bindEducationSortable();
  disableResumeSpellcheck();
}

export function addEducation(): void {
  const list = document.getElementById("education-list");
  if (!list) return;
  const item = document.createElement("div");
  item.className = "education-item";
  item.innerHTML = `
    <button type="button" class="job-drag-handle row-action-hint" title="${EDUCATION_ITEM_DRAG_TITLE}" aria-label="${EDUCATION_ITEM_DRAG_TITLE}">${JOB_DRAG_SORT_ICON}</button>
    <button type="button" class="delete-education-hint delete-row-hint row-action-hint" title="删除此教育经历" aria-label="删除此教育经历"></button>
    <div class="education-item-header">
      <p class="edu-title" contenteditable="true">学历</p>
    </div>
    <p class="edu-school" contenteditable="true">学校名称  专业</p>
    <p class="edu-period" contenteditable="true" style="color:#ddd;">开始年月 - 结束年月</p>
  `;
  list.appendChild(item);
  ensureEducationItems();
}

function ensureEducationSection(): void {
  migrateLegacyEducation();
  const list = document.getElementById("education-list");
  if (!list) return;

  ensureEducationItems();

  let addBtn = document.querySelector(".sidebar .add-education-btn") as HTMLButtonElement | null;
  if (!addBtn) {
    addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = resumeAddButtonClass("sidebar", "add-education-btn");
    addBtn.textContent = "+ 增加教育经历";
    list.insertAdjacentElement("afterend", addBtn);
  } else {
    addBtn.className = resumeAddButtonClass("sidebar", "add-education-btn");
    if (!addBtn.textContent?.trim()) addBtn.textContent = "+ 增加教育经历";
  }
}

function bindEducationAddButton(): void {
  document.querySelectorAll(".sidebar .add-education-btn").forEach((btn) => {
    const el = btn as HTMLButtonElement;
    if (el.dataset.eduBound === "1") return;
    el.dataset.eduBound = "1";
    el.onclick = function (ev) {
      ev.preventDefault();
      addEducation();
    };
  });
}

export function addSkillGroup(): void {
  const groups = document.getElementById("skill-groups");
  if (!groups) return;
  const div = document.createElement("div");
  div.className = "skill-group";
  div.innerHTML = `
    <button type="button" class="job-drag-handle row-action-hint" title="${SKILL_GROUP_DRAG_TITLE}" aria-label="${SKILL_GROUP_DRAG_TITLE}">${JOB_DRAG_SORT_ICON}</button>
    <button type="button" class="delete-skill-group-hint delete-row-hint row-action-hint" title="删除此专业" aria-label="删除此专业"></button>
    <div class="skill-group-header">
      <div class="skill-major" contenteditable="true">专业名称</div>
    </div>
    <ul class="job-desc-list">
      <li class="job-desc-row"><span class="job-desc-text" contenteditable="true">技能描述</span></li>
    </ul>
    <button type="button" class="add-job-desc-btn add-btn">+ 增加</button>
  `;
  groups.appendChild(div);
  ensureSkillGroupControls();
}

function bindExperienceAddButton(): void {
  document.querySelectorAll(".main-content > .add-btn").forEach((btn) => {
    const el = btn as HTMLButtonElement;
    if (el.classList.contains("add-job-desc-btn")) return;
    if (el.textContent?.trim() !== "+ 添加工作经历") return;
    if (el.dataset.expBound === "1") return;
    el.dataset.expBound = "1";
    el.onclick = function (ev) {
      ev.preventDefault();
      addExperience();
    };
  });
}

function bindSkillAddButton(): void {
  document.querySelectorAll("#skills ~ .add-btn, #skills + .add-btn").forEach((btn) => {
    const el = btn as HTMLButtonElement;
    if (el.dataset.skillBound === "1") return;
    el.dataset.skillBound = "1";
    el.onclick = function (ev) {
      ev.preventDefault();
      addSkillGroup();
    };
  });
  const skillsSection = document.getElementById("skills");
  if (!skillsSection) return;
  const next = skillsSection.parentElement?.querySelectorAll(".add-btn");
  next?.forEach((btn) => {
    const el = btn as HTMLButtonElement;
    if (el.closest(".job-item") || el.closest(".skill-group")) return;
    const text = el.textContent?.trim();
    if (text !== "+ 添加专业") return;
    if (el.dataset.skillBound === "1") return;
    el.dataset.skillBound = "1";
    el.onclick = function (ev) {
      ev.preventDefault();
      addSkillGroup();
    };
  });
}

function bindEmploymentStatusTag(): void {
  const tag = document.getElementById("employmentStatusTag");
  if (!tag || tag.dataset.statusBound === "1") return;
  tag.dataset.statusBound = "1";
  tag.addEventListener("blur", function () {
    if (!tag.textContent?.trim()) tag.textContent = "在职";
  });
}

function normalizeEmploymentStatusIcon(statusRow: Element): void {
  const icon = statusRow.querySelector(".sidebar-info-icon");
  if (!icon) return;
  icon.className = "sidebar-info-icon employment-status-icon";
  icon.setAttribute("aria-hidden", "true");
  if (!icon.querySelector("svg") && icon.textContent?.trim() === EMPLOYMENT_STATUS_ICON) return;
  icon.textContent = EMPLOYMENT_STATUS_ICON;
}

function buildEmploymentStatusRow(text: string): HTMLParagraphElement {
  const statusRow = document.createElement("p");
  statusRow.className = "sidebar-info-row employment-status-row";
  const icon = document.createElement("span");
  icon.className = "sidebar-info-icon employment-status-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = EMPLOYMENT_STATUS_ICON;
  const body = document.createElement("span");
  body.className = "sidebar-info-body";
  body.id = "employmentStatusTag";
  body.contentEditable = "true";
  body.spellcheck = false;
  body.textContent = text || "在职";
  statusRow.append(icon, body);
  return statusRow;
}

function ensureEmploymentStatusTag(): void {
  const sidebar = document.querySelector(".sidebar");
  const loc = document.getElementById("sidebar-location");
  if (!sidebar || !loc) return;

  const statusRow = sidebar.querySelector(".employment-status-row");
  const legacyTag = document.getElementById("employmentStatusTag");
  const savedText = legacyTag?.textContent?.trim() || "在职";

  if (!statusRow) {
    loc.insertAdjacentElement("afterend", buildEmploymentStatusRow(savedText));
  } else if (!statusRow.querySelector(".sidebar-info-icon")) {
    const text = legacyTag ? savedText : "在职";
    statusRow.replaceWith(buildEmploymentStatusRow(text));
  } else {
    normalizeEmploymentStatusIcon(statusRow);
  }

  bindEmploymentStatusTag();
}

function finishInlineUrlEdit(link: HTMLAnchorElement): void {
  if (!link || link.dataset.urlEditing !== "1") return;
  const savedLabel = link.dataset.savedLabel || "";
  let url = link.textContent?.trim() ?? "";
  if (!url) {
    url = link.getAttribute("href") || "";
  } else {
    link.setAttribute("href", url);
  }

  if (link.dataset.type === "email" && /^mailto:/i.test(url)) {
    link.textContent = url.replace(/^mailto:/i, "");
  } else {
    link.textContent = savedLabel || link.textContent;
  }

  link.classList.remove("contact-link-editing-url");
  link.removeAttribute("title");
  delete link.dataset.urlEditing;
  delete link.dataset.savedLabel;
}

function cancelInlineUrlEdit(link: HTMLAnchorElement): void {
  if (!link || link.dataset.urlEditing !== "1") return;
  link.textContent = link.dataset.savedLabel || link.textContent;
  link.classList.remove("contact-link-editing-url");
  link.removeAttribute("title");
  delete link.dataset.urlEditing;
  delete link.dataset.savedLabel;
}

function startInlineUrlEdit(link: HTMLAnchorElement): void {
  if (!link) return;
  if (link.dataset.urlEditing === "1") {
    link.focus();
    return;
  }
  link.dataset.urlEditing = "1";
  link.dataset.savedLabel = link.textContent ?? "";
  link.textContent = link.getAttribute("href") || "";
  link.classList.add("contact-link-editing-url");
  link.title = "编辑链接地址，Enter 确认，Esc 取消";
  link.focus();
  requestAnimationFrame(function () {
    const range = document.createRange();
    range.selectNodeContents(link);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  });
}

function bindContactLinkInlineEdit(link: HTMLAnchorElement): void {
  if (!link || link.dataset.inlineUrlBound === "1") return;
  link.dataset.inlineUrlBound = "1";
  link.addEventListener("blur", function () {
    if (link.dataset.urlEditing === "1") finishInlineUrlEdit(link);
  });
  link.addEventListener("keydown", function (e) {
    if (link.dataset.urlEditing !== "1") return;
    if (e.key === "Enter") {
      e.preventDefault();
      link.blur();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancelInlineUrlEdit(link);
      link.blur();
    }
  });
}

function bindEditUrlHint(hint: HTMLElement, link: HTMLAnchorElement): void {
  hint.title = "在原字段编辑网址";
  hint.onclick = function (ev) {
    ev.stopPropagation();
    ev.preventDefault();
    startInlineUrlEdit(link);
  };
}

function bindDeleteRowHint(del: HTMLElement, row: Element): void {
  setDeleteRowIcon(del);
  del.title = "删除该行";
  del.setAttribute("aria-label", "删除该行");
  del.onclick = function (ev) {
    ev.stopPropagation();
    ev.preventDefault();
    row.remove();
  };
}

function ensureContactDocumentListeners(): void {
  if (contactDocumentListenersBound) return;
  contactDocumentListenersBound = true;

  document.addEventListener("click", function (e) {
    const target = e.target as HTMLElement | null;
    const link = target?.closest("a.contact-link") as HTMLAnchorElement | null;
    if (!link) return;
    if (link.closest("#previewContent")) return;
    if (link.dataset.urlEditing === "1") return;

    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const href = link.getAttribute("href");
      if (href) window.open(href, "_blank", "noopener,noreferrer");
    } else {
      e.preventDefault();
      link.focus();
    }
  });

  document.addEventListener("dblclick", function (e) {
    const target = e.target as HTMLElement | null;
    const link = target?.closest("a.contact-link") as HTMLAnchorElement | null;
    if (!link) return;
    if (link.closest("#previewContent")) return;
    e.preventDefault();
    startInlineUrlEdit(link);
  });
}

function addLinkHints(): void {
  document.querySelectorAll("a.contact-link").forEach((linkEl) => {
    const link = linkEl as HTMLAnchorElement;
    const row = link.closest("p");
    if (!row) return;
    row.classList.add("contact-row", "sidebar-info-row");

    let hint = row.querySelector(".edit-url-hint") as HTMLButtonElement | null;
    if (!hint) {
      hint = document.createElement("button");
      hint.type = "button";
      hint.className = resumeEditUrlButtonClass();
      hint.textContent = "✏️";
      link.insertAdjacentElement("afterend", hint);
    }
    bindContactLinkInlineEdit(link);
    bindEditUrlHint(hint, link);

    const noDelete =
      (row as HTMLElement).dataset.noDelete === "true" || link.dataset.type === "email";
    let del = row.querySelector(".delete-row-hint") as HTMLButtonElement | null;
    if (noDelete) {
      del?.remove();
    } else {
      if (!del) {
        del = document.createElement("button");
        del.type = "button";
        del.className = resumeDestroyButtonClass();
        const editHint = row.querySelector(".edit-url-hint");
        if (editHint) editHint.insertAdjacentElement("afterend", del);
        else link.insertAdjacentElement("afterend", del);
      }
      bindDeleteRowHint(del, row);
    }
  });
}

function createContactLinkRow(preset: ContactPreset): HTMLParagraphElement {
  const row = document.createElement("p");
  row.className = "sidebar-info-row contact-row";
  const iconSlot = document.createElement("span");
  iconSlot.className = "sidebar-info-icon";
  if (preset.iconClass) iconSlot.classList.add(preset.iconClass);
  if (preset.iconHtml) {
    iconSlot.innerHTML = preset.iconHtml;
  } else {
    iconSlot.textContent = preset.iconText || preset.icon || "";
  }
  const body = document.createElement("span");
  body.className = "sidebar-info-body";
  const link = document.createElement("a");
  link.href = preset.href;
  link.className = "contact-link";
  link.contentEditable = "true";
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = preset.label;
  body.appendChild(link);
  row.appendChild(iconSlot);
  row.appendChild(body);
  return row;
}

function closeContactTagMenu(): void {
  const menu = document.getElementById("contactTagMenu");
  const btn = document.getElementById("addContactTagBtn");
  menu?.classList.remove("open");
  btn?.setAttribute("aria-expanded", "false");
}

function toggleContactTagMenu(): void {
  const menu = document.getElementById("contactTagMenu");
  const btn = document.getElementById("addContactTagBtn");
  if (!menu || !btn) return;
  const open = !menu.classList.contains("open");
  menu.classList.toggle("open", open);
  btn.setAttribute("aria-expanded", open ? "true" : "false");
}

function appendContactTag(presetKey: string): void {
  let preset: ContactPreset;
  if (presetKey === "custom") {
    const label = window.prompt("显示名称：", "自定义链接");
    if (label === null || !label.trim()) return;
    const href = window.prompt("链接地址：", "https://");
    if (href === null || !href.trim()) return;
    preset = { icon: "🔗", label: label.trim(), href: href.trim() };
  } else {
    preset = CONTACT_TAG_PRESETS[presetKey];
    if (!preset) return;
  }
  const list = document.getElementById("contact-link-rows");
  if (!list) return;
  list.appendChild(createContactLinkRow(preset));
  addLinkHints();
  closeContactTagMenu();
}

function initContactTagAdd(): void {
  const btn = document.getElementById("addContactTagBtn");
  const menu = document.getElementById("contactTagMenu");
  if (!btn || !menu) return;
  btn.onclick = function (ev) {
    ev.stopPropagation();
    toggleContactTagMenu();
  };
  menu.onclick = function (ev) {
    const item = (ev.target as HTMLElement).closest("[data-preset]") as HTMLElement | null;
    if (!item) return;
    ev.stopPropagation();
    appendContactTag(item.dataset.preset ?? "");
  };
  if (!contactTagOutsideCloseBound) {
    document.addEventListener("click", function (ev) {
      if (!(ev.target as HTMLElement).closest("#contactTagAdd")) closeContactTagMenu();
    });
    contactTagOutsideCloseBound = true;
  }
}

export function installLegacyResumeGlobals(): void {
  const g = window as unknown as Record<string, unknown>;
  g.addExperience = addExperience;
  g.addSkillGroup = addSkillGroup;
  g.addEducation = addEducation;
  g.handlePhoto = handlePhoto;
}

export function uninstallLegacyResumeGlobals(): void {
  const g = window as unknown as Record<string, unknown>;
  delete g.addExperience;
  delete g.addSkillGroup;
  delete g.addEducation;
  delete g.handlePhoto;
}

export function rebindResumeAfterLoad(): void {
  ensureContactDocumentListeners();
  installLegacyResumeGlobals();
  bindPhotoUpload();
  setTimeout(function () {
    normalizeResumeEditorChrome();
    disableResumeSpellcheck();
    const resume = document.getElementById("resume");
    ensureSidebarBackground(resume);
    ensureEmploymentStatusTag();
    initContactTagAdd();
    addLinkHints();
    ensureExperienceDeleteHints();
    ensureExperienceDragHandles();
    bindExperienceSortable();
    ensureJobDescControls();
    ensureSkillGroupControls();
    ensureEducationSection();
    bindExperienceAddButton();
    bindSkillAddButton();
    bindEducationAddButton();
  }, 100);
}