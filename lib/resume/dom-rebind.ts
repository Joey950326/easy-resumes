/** Legacy DOM ensure/rebind helpers (ported from index.html) for snapshot apply. */

import { appAlert } from "@/lib/ui/app-messages";

const GITHUB_MARK_ICON =
  '<svg class="contact-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.13-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.54.82 1.25.82 2.13 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>';

const DELETE_MINUS_ICON =
  '<svg class="delete-minus-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.25"/><path d="M5 8h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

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

export function applyResumeSnapshotToDom(
  resume: HTMLElement,
  obj: { html: string; photo?: string }
): void {
  resume.innerHTML = obj.html;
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

function ensureSidebarBackground(resume: HTMLElement | null): void {
  if (!resume || resume.querySelector(".resume-sidebar-bg")) return;
  const bg = document.createElement("div");
  bg.className = "resume-sidebar-bg";
  bg.setAttribute("aria-hidden", "true");
  resume.insertBefore(bg, resume.firstChild);
}

export function handlePhoto(input: HTMLInputElement): void {
  if (input.files && input.files[0]) {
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
    };
    reader.readAsDataURL(input.files[0]);
  }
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
}

function bindDeleteJobHint(del: HTMLElement, item: Element): void {
  setDeleteRowIcon(del);
  del.title = "删除此工作经历";
  del.setAttribute("role", "button");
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

function ensureExperienceDeleteHints(): void {
  document.querySelectorAll("#experience-list .job-item").forEach((item) => {
    let del = item.querySelector(".delete-job-hint") as HTMLElement | null;
    if (!del) {
      del = document.createElement("span");
      del.className = "delete-job-hint delete-row-hint row-action-hint";
      item.insertBefore(del, item.firstChild);
    }
    bindDeleteJobHint(del, item);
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

function bindDeleteJobDescHint(del: HTMLElement, row: Element, ul: HTMLUListElement): void {
  setDeleteRowIcon(del);
  del.title = "删除此行描述";
  del.setAttribute("role", "button");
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

function ensureJobDescControls(): void {
  document.querySelectorAll("#experience-list .job-item").forEach((jobItem) => {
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
      let del = row.querySelector(".delete-job-desc-hint") as HTMLElement | null;
      if (!del) {
        del = document.createElement("span");
        del.className = "delete-job-desc-hint delete-row-hint row-action-hint";
        row.appendChild(del);
      }
      bindDeleteJobDescHint(del, row, ul!);
    });

    let addBtn = jobItem.querySelector(".add-job-desc-btn") as HTMLButtonElement | null;
    if (!addBtn) {
      addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "add-job-desc-btn add-btn";
      addBtn.textContent = "+ 增加";
      jobItem.appendChild(addBtn);
    }
    addBtn.textContent = "+ 增加";
    addBtn.onclick = function (ev) {
      ev.preventDefault();
      addJobDescRow(ul!, "工作内容描述");
      ensureJobDescControls();
    };
  });
}

export function addExperience(): void {
  const list = document.getElementById("experience-list");
  if (!list) return;
  const div = document.createElement("div");
  div.className = "job-item";
  div.innerHTML = `
    <span class="delete-job-hint delete-row-hint row-action-hint" role="button" title="删除此工作经历" aria-label="删除此工作经历"></span>
    <div class="job-date" contenteditable="true">开始时间 - 结束时间</div>
    <div class="job-header">
      <span class="job-title" contenteditable="true">职位名称</span>
      <span class="job-company" contenteditable="true">公司名称 - 城市</span>
    </div>
    <div class="project-name" contenteditable="true">项目名称</div>
    <ul class="job-desc-list">
      <li class="job-desc-row"><span class="job-desc-text" contenteditable="true">工作内容描述 1</span></li>
      <li class="job-desc-row"><span class="job-desc-text" contenteditable="true">工作内容描述 2</span></li>
    </ul>
    <button type="button" class="add-job-desc-btn add-btn">+ 增加</button>
  `;
  list.appendChild(div);
  ensureExperienceDeleteHints();
  ensureJobDescControls();
}

function bindDeleteSkillGroupHint(del: HTMLElement, group: Element): void {
  setDeleteRowIcon(del);
  del.title = "删除此专业";
  del.setAttribute("role", "button");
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
    let del = row.querySelector(".delete-job-desc-hint") as HTMLElement | null;
    if (!del) {
      del = document.createElement("span");
      del.className = "delete-job-desc-hint delete-row-hint row-action-hint";
      row.appendChild(del);
    }
    bindDeleteJobDescHint(del, row, ul!);
  });

  let addBtn = block.querySelector(".add-job-desc-btn") as HTMLButtonElement | null;
  if (!addBtn) {
    addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "add-job-desc-btn add-btn";
    addBtn.textContent = "+ 增加";
    block.appendChild(addBtn);
  }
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
  addBtn.className = "add-job-desc-btn add-btn";
  addBtn.textContent = "+ 增加";
  group.appendChild(addBtn);
  groups.appendChild(group);

  oldP?.remove();
  oldUl?.remove();
  skills.appendChild(groups);
  ensureSkillGroupControls();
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

    let groupDel = group.querySelector(".delete-skill-group-hint") as HTMLElement | null;
    if (!groupDel) {
      groupDel = document.createElement("span");
      groupDel.className = "delete-skill-group-hint delete-row-hint row-action-hint";
      group.insertBefore(groupDel, group.firstChild);
    }
    ensureDescBlockControls(group, {
      deleteGroupSelector: ".delete-skill-group-hint",
      onDeleteGroup: bindDeleteSkillGroupHint,
      defaultLineText: "技能描述",
      afterLineAdd: ensureSkillGroupControls,
    });
  });
}

export function addSkillGroup(): void {
  const groups = document.getElementById("skill-groups");
  if (!groups) return;
  const div = document.createElement("div");
  div.className = "skill-group";
  div.innerHTML = `
    <span class="delete-skill-group-hint delete-row-hint row-action-hint" role="button" title="删除此专业" aria-label="删除此专业"></span>
    <div class="skill-major" contenteditable="true">专业名称</div>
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

function buildEmploymentStatusRow(text: string): HTMLParagraphElement {
  const statusRow = document.createElement("p");
  statusRow.className = "sidebar-info-row employment-status-row";
  const icon = document.createElement("span");
  icon.className = "sidebar-info-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "👤";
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
  del.setAttribute("role", "button");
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

    let hint = row.querySelector(".edit-url-hint") as HTMLElement | null;
    if (!hint) {
      hint = document.createElement("span");
      hint.className = "edit-url-hint row-action-hint";
      hint.textContent = "✏️";
      link.insertAdjacentElement("afterend", hint);
    }
    bindContactLinkInlineEdit(link);
    bindEditUrlHint(hint, link);

    const noDelete =
      (row as HTMLElement).dataset.noDelete === "true" || link.dataset.type === "email";
    let del = row.querySelector(".delete-row-hint") as HTMLElement | null;
    if (noDelete) {
      del?.remove();
    } else {
      if (!del) {
        del = document.createElement("span");
        del.className = "delete-row-hint row-action-hint";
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
  g.handlePhoto = handlePhoto;
}

export function uninstallLegacyResumeGlobals(): void {
  const g = window as unknown as Record<string, unknown>;
  delete g.addExperience;
  delete g.addSkillGroup;
  delete g.handlePhoto;
}

export function rebindResumeAfterLoad(): void {
  ensureContactDocumentListeners();
  installLegacyResumeGlobals();
  bindPhotoUpload();
  setTimeout(function () {
    const resume = document.getElementById("resume");
    ensureSidebarBackground(resume);
    ensureEmploymentStatusTag();
    initContactTagAdd();
    addLinkHints();
    ensureExperienceDeleteHints();
    ensureJobDescControls();
    ensureSkillGroupControls();
    bindExperienceAddButton();
    bindSkillAddButton();
  }, 100);
}