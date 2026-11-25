# Legacy editor exploration (Next.js refactor)

Sources: `index.html` (~1784 lines), `spec.md`, ADR-0001/0002, `GLOSSARY.md`, ticket `07-retire-legacy-stack.md`.

---

## 1. Legacy DOM structure

### Page shell

| Layer | IDs / classes | Role |
|-------|----------------|------|
| Editor chrome | `.toolbar` | Sticky top bar; hidden on print |
| Document wrapper | `#resume-container` | White card, max-width 900px |
| Resume grid | `#resume.resume` | CSS grid **68% / 32%**, min-height 1100px |
| Sidebar paint | `.resume-sidebar-bg` | Absolute right 32% column, `#2C3E50` (injected if missing) |
| Preview overlay | `#previewModal.preview-modal`, `#previewContent` | Full-screen modal; clones `#resume-container` |

### Main column (`.main-content`)

| Section | Structure | Notable classes / IDs |
|---------|-----------|------------------------|
| Header | Photo + name/title | `.header-row`, `.photo-box`, `#photoImg`, `#photoPlaceholder`, `#photoInput`, `.name-title`, `.name`, `.title` |
| 自我介绍 | Single block | `.section-title`, `.self-intro` |
| 工作经历 | Repeatable jobs | `#experience-list`, `.job-item`, `.job-date`, `.job-header`, `.job-title`, `.job-company`, `.project-name`, `.job-desc-list`, `.job-desc-row`, `.job-desc-text`, `.delete-job-hint`, `.add-job-desc-btn` |
| Add job | Control | `.add-btn` + `onclick="addExperience()"` |
| 专业技能 | Groups | `#skills`, `#skill-groups`, `.skill-group`, `.skill-major`, `.delete-skill-group-hint` |
| Add skill group | Control | `.add-btn` + `onclick="addSkillGroup()"` |

### Sidebar (`.sidebar`)

| Section | Structure | Notable classes / IDs |
|---------|-----------|------------------------|
| 个人信息 | Rows with emoji/SVG icons | `.sidebar-info-row`, `.sidebar-info-icon`, `.sidebar-info-body`, `#sidebar-location`, `#employmentStatusTag` (`.employment-status-row`) |
| Email (no delete) | Contact row | `data-no-delete="true"`, `a.contact-link[data-type="email"]` |
| Phone | Plain text row | — |
| Extra links | Container | `#contact-link-rows`, `.contact-row`, `a.contact-link` |
| Add contact preset | Menu | `#contactTagAdd`, `#addContactTagBtn`, `#contactTagMenu` (`data-preset`: website, github, leetcode, linkedin, upwork, custom) |
| 教育经历 | Three lines | `.edu-title` + plain `p` |

### Editor-only UI (stripped for preview / print / PDF)

Selector constant `EDITOR_ONLY_SELECTOR`:

`.add-btn`, `.add-job-desc-btn`, `.contact-tag-add`, `.contact-tag-menu`, `#photoInput`, `.edit-url-hint`, `.delete-row-hint`, `.delete-job-hint`, `.delete-job-desc-hint`, `.delete-skill-group-hint`

Also: `contenteditable` removed, `onclick` removed, photo placeholder hidden in export.

### Toolbar actions (`index.html` lines 427–435)

| Button class | Handler | Behavior |
|--------------|---------|----------|
| `.btn-primary` | `exportPDF()` | html2pdf.js on `#resume-container` |
| `.btn-secondary` | `printResume()` | Adjust sidebar height, `window.print()` |
| `.btn-preview` | `openPreview()` | Clone + strip chrome into modal |
| `.btn-success` | `saveLocal()` | Snapshot → `localStorage` + optional `POST /api/resume` or download |
| `.btn-secondary` | `loadFromJsonFile()` | Hidden `#resumeDataInput` file picker |
| `.btn-secondary` | `loadDefaultResume()` | `fetch('default-resume.json')` + confirm |
| (on load) | `loadLocal()` | Confirm if `localStorage.resumeData` exists |

Toolbar button styles: `.btn-preview`, `.btn-primary`, `.btn-secondary`, `.btn-success`.

### External script

- html2pdf 0.10.1 from cdnjs (`html2pdf.bundle.min.js`).

---

## 2. Key JS functions to port

Grouped by concern; most `ensure*` + bind helpers should become React effects/hooks after DOM mount and after snapshot apply.

### Snapshot persistence (ADR-0002: client-only)

| Function | Notes |
|----------|--------|
| `getResumeSnapshot()` | `{ version: 1, savedAt, html: #resume.innerHTML, photo: #photoImg.src }` |
| `applyResumeSnapshot(obj)` | Validates `html`, sets innerHTML + photo, calls `rebindResumeAfterLoad()` |
| `rebindResumeAfterLoad()` | Rebind photo click; re-run all `ensure*` + `initContactTagAdd` + `addLinkHints` |
| `saveLocal()` | `localStorage.setItem('resumeData', …)`; legacy tries `POST /api/resume` → drop in Next; always download JSON |
| `downloadResumeJson()` | Blob download as `resume.json` |
| `loadFromJsonFile()` / `handleResumeDataFile()` | FileReader → apply + localStorage |
| `loadLocal()` | Read localStorage (startup prompt only today) |
| `loadDefaultResume()` | Fetch default JSON, clear localStorage on success |

**Storage keys / filenames:** `localStorage` key `resumeData`; download name `resume.json`; reset asset `default-resume.json`.

### Experience & skills

| Function | Notes |
|----------|--------|
| `addExperience()` | Appends `.job-item` template |
| `ensureExperienceDeleteHints()` | SVG minus on each job; min 1 job |
| `ensureJobDescControls()` | Normalizes `.job-desc-list`, add row btn, delete hints per bullet |
| `addJobDescRow()` / `normalizeJobDescList()` / `bindDeleteJobDescHint()` | Bullet CRUD |
| `addSkillGroup()` | Appends `.skill-group` |
| `ensureSkillGroupControls()` | Uses shared `ensureDescBlockControls()` |
| `migrateLegacySkills()` | One-time DOM migration from old `#skills` p/ul layout |
| `ensureDescBlockControls()` | Shared pattern for skill groups (and job blocks) |

### Sidebar, photo, contacts

| Function | Notes |
|----------|--------|
| `handlePhoto()` | FileReader → `#photoImg` data URL |
| `ensureSidebarBackground(resume)` | Insert `.resume-sidebar-bg` if absent |
| `ensureEmploymentStatusTag()` | Normalize employment row structure; default text `在职` |
| `bindEmploymentStatusTag()` | Blur → default if empty |
| `initContactTagAdd()` / `appendContactTag()` / `CONTACT_TAG_PRESETS` | Preset contact rows |
| `createContactLinkRow()` | Build row DOM |
| `addLinkHints()` | ✏️ `.edit-url-hint`, delete minus (not on email) |
| `startInlineUrlEdit()` / `finishInlineUrlEdit()` / `cancelInlineUrlEdit()` | Inline URL edit on `.contact-link` |
| `bindContactLinkInlineEdit()` / `bindEditUrlHint()` / `bindDeleteRowHint()` | Event wiring |
| Global click/dblclick handlers | Ctrl/Cmd+click opens link; else edit label; dblclick → URL edit |

### Preview / print / PDF

| Function | Notes |
|----------|--------|
| `stripResumeEditorUI(root)` | Remove chrome + contenteditable |
| `openPreview()` / `closePreview()` | Modal clone |
| `printResume()` | `applyPrintSidebarHeight()` then print |
| `applyPrintSidebarHeight()` / `resolvePrintDocumentHeight()` / `getPrintPageHeightPx()` | Print layout math |
| `beforeprint` / `afterprint` listeners | Same sidebar height fix |
| `exportPDF()` | html2pdf + `onclone` pipeline |
| `injectResumeExportStyles()` | Fixed A4 width px (794), grid columns |
| `syncSidebarBackgroundForExport()` / `measureMainContentHeight()` | Sidebar height sync for canvas |
| `extendSidebarCanvas()` + pixel helpers | Post-process canvas for sidebar column bleed |

### Utilities

| Function | Notes |
|----------|--------|
| `setDeleteRowIcon()` | Injects `DELETE_MINUS_ICON` SVG |
| `isPreviewContactLink()` | Guard preview modal from edit behaviors |

### Init (`window.load`)

Order: `ensureSidebarBackground` → `ensureEmploymentStatusTag` → `initContactTagAdd` → `addLinkHints` → experience/skill ensures → optional `loadLocal()` confirm.

---

## 3. Suggested Next.js folder map

No `app/` yet in repo; target layout per `spec.md` (App Router, `output: 'export'`).

```
app/
  layout.tsx                 # fonts (YaHei/PingFang), global styles
  page.tsx                   # `/` minimal landing (shadcn marketing-lite)
  editor/
    page.tsx                 # `/editor` — client component shell
components/
  editor/
    EditorToolbar.tsx        # shadcn buttons → save/load/reset/preview/print/pdf
    PreviewDialog.tsx        # replaces #previewModal
  resume/
    ResumeDocument.tsx       # #resume-container + grid (or dangerouslySetInnerHTML phase 1)
    resume-document.css      # ported grid/typography (Tailwind + module or globals)
  ui/                        # shadcn primitives
hooks/
  useResumeSnapshot.ts       # get/apply snapshot, localStorage
  useResumeEnsures.ts        # port ensure* after mount/apply
  useContactLinks.ts         # presets, inline URL edit, hints
  useResumeExport.ts         # strip chrome, print layout, html2pdf
lib/
  resume/
    snapshot.ts              # types, validate snapshot
    constants.ts               # PDF_PAGE_WIDTH_PX, EDITOR_ONLY_SELECTOR, presets
    strip-editor-ui.ts
    print-layout.ts
    pdf-export.ts
public/
  default-resume.json        # reset template (moved from repo root)
scripts/
  build-default-resume.mjs   # replaces build_default_resume.py
```

**Dependencies to add:** `html2pdf.js` (npm, not CDN) for parity; shadcn for chrome only.

**Routes:** `/` landing, `/editor` full editor. Legacy `index.html` retired after phase 4 / ticket 07.

---

## 4. resume.json / default template

| Asset | Current location | Target (spec) | Shape |
|-------|------------------|---------------|--------|
| **Default resume** | `C:\Users\Joey\code\projects\easy-resumes\default-resume.json` | `public/default-resume.json` | `{ "version": 1, "savedAt": null, "html": "<inner of #resume>", "photo": "" }` |
| **User snapshot (legacy)** | `C:\Users\Joey\code\projects\easy-resumes\resume.json` (when `dev_server` POST succeeds) | **Not in repo** — download only per ADR-0002 | Same shape as above |

**Template source of truth today:**

1. Embedded HTML inside `index.html` under `<div class="resume" id="resume">`.
2. `build_default_resume.py` scrapes that inner HTML and writes `default-resume.json`.
3. Reset in browser: `fetch('default-resume.json')` → `applyResumeSnapshot()`.

**Next:** Node script reads seed template (likely extracted constant/component or still scraped once) → `public/default-resume.json`. Remove repo-root `resume.json` as a synced artifact from docs/.gitignore expectations.

---

## 5. Python scripts to retire (ticket 07)

| Script | Path | Role today | Replacement |
|--------|------|------------|-------------|
| `dev_server.py` | repo root | Static file server on port 8765; `POST /api/resume` writes `resume.json` | `npm run dev` / `next dev`; **no** resume POST (ADR-0002) |
| `build_default_resume.py` | repo root | Parses `index.html` `#resume` inner HTML → `default-resume.json` | `scripts/build-default-resume.mjs` (or similar) → `public/default-resume.json` |

**Also in ticket 07 scope (not Python):**

- Delete or archive `index.html` as formal entry after parity (ticket 06 blocks 07).
- Update README: routes, client-only save/load, static export deploy.
- Stop documenting `python dev_server.py` and server-side `resume.json` sync.

---

## Quick refs

- **Grid:** `grid-template-columns: 68% 32%`; sidebar text on transparent column over `.resume-sidebar-bg`.
- **Glossary terms:** Resume document, Editor chrome, Resume snapshot, Default resume, Contact link row, Skill group, Experience item (`GLOSSARY.md`).
- **Line count:** `index.html` ≈ 1784 lines (inline CSS + DOM + ~1200 lines JS).