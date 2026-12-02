# Repeatable block drag reorder (editor)

Status: accepted

Users need to change the order of repeatable blocks in the **Resume document** without retyping content: **Experience item** (工作经历), **Skill group** (专业技能), and **Education item** (教育经历). Order must survive save/load (**Resume snapshot** `html`), preview, and PDF export, and must not change export layout beyond reordering blocks.

We reorder items in the live DOM using **SortableJS**, initialized from `rebindResumeAfterLoad()` in `lib/resume/dom-rebind.ts` on `#experience-list` (`.job-item`), `#skill-groups` (`.skill-group`), and `#education-list` (`.education-item`). Each block gets a drag **Editor chrome** handle (not the whole card); handles are stripped with existing `stripResumeEditorUI` / `EDITOR_ONLY_SELECTOR` rules. New items from `add*` helpers and items injected by `ensure*DragHandles()` follow the same pattern as delete-hint controls.

**Why SortableJS on the DOM, not @dnd-kit in React:** The editor path is snapshot-driven (`ResumeEditorView` applies `innerHTML` and rebinds DOM handlers). Persistence reads `#resume` markup, and “+ 添加工作经历” appends DOM via `addExperience()`. Reordering in React state alone would diverge from saved HTML after load, add, or reset. DOM-level sort keeps a single source of truth and a minimal diff.

**Considered options**

- **@dnd-kit on `ExperienceSection`:** Better a11y and React ergonomics, but requires reconciling React state with snapshot `innerHTML` and the DOM `addExperience()` path—not minimal MVP.
- **SortableJS on `#experience-list`:** Matches persistence and rebind; one dependency; aligns with existing `ensure*` / `bind*` editor chrome.

**Scope (MVP)**

- Top-level `.job-item` in `#experience-list`, `.skill-group` in `#skill-groups`, `.education-item` in `#education-list`.
- No reorder for project or skill description lines, education fields within an item, or contact rows.
- No snapshot `version` bump; order is implicit in `html`.
- Pointer drag via handle only; full keyboard reorder deferred.

**Out of scope (for this ADR)**

- Unifying editor onto React-controlled lists (removing DOM `add*` helpers).
- Drag reorder for contact link rows or other sidebar fields.

**Consequences**

- Dependency: `sortablejs` (types if needed).
- Touchpoints: `dom-rebind.ts`, `export.ts` selector list, resume editor CSS (+ export CSS parity), optional `default-resume-seed.html` + `build:default-resume`.
- `components/resume/experience-section.tsx` is not the runtime editor surface today; parity there is optional follow-up.

**Verification**

- Drag changes on-screen order; save → reload preserves order.
- Preview / PDF: no drag handles; order matches editor.
- Add job / skill group / education, reset template, delete-last-guard behavior unchanged.