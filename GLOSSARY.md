# Easy Resumes

Browser-based resume editor: users edit a two-column **Resume document**, export to PDF or print, and persist via **Resume snapshot** files.

## Language

**Resume document**:
The printable résumé inside `#resume`, including all sections the user edits. Styled per **Resume layout**; export and print use the same DOM.
_Avoid_: Template, CV layout (use only in user-facing copy if needed)

**Resume layout**:
Identifies which résumé structure and default snapshot the editor uses. Canonical ids: `two` (dual-column product layout) and `classic` (single-column). Stored on **Resume snapshot** as `layoutId`; entry from home uses matching `skin` query. Layouts are not converted automatically; loading a snapshot with a mismatched `layoutId` is rejected.
_Avoid_: Template (marketing), skin (URL-only without snapshot field)

**Editor chrome**:
Toolbars, dialogs, add/delete controls, and other UI that does not appear in export. May use shadcn; must be stripped before preview, print, and PDF.
_Avoid_: Chrome (browser), shell (too vague)

**Resume snapshot**:
Persisted state as JSON: **layoutId**, résumé markup, and optional photo Data URL. Version 1 snapshots without `layoutId` are treated as layout `two`. Stored only on the client (localStorage and user-chosen files); never sent to the server for storage.
_Avoid_: Resume data model (reserved for a possible future structured schema)

**UI locale**:
The language of **Editor chrome** and marketing shell (toolbar, dialogs, home page). Persisted on the client; does not by itself change user-written text inside the **Resume document**.
_Avoid_: App language, site language (too broad)

**Default resume**:
The bundled static **Resume snapshot** used when the editor loads with no draft or when the user confirms reset. One asset per **UI locale**: English at `default-resume.json`, Chinese at `default-resume.zh-CN.json`. Fetched from the site origin, not from user upload.
_Avoid_: Template file, seed HTML (build-time sources only)

**Template card (marketing)**:
A home-page card that previews a resume layout style (e.g. classic, dual-column, creative). Thumbnails and Free/Pro labels may follow product design; only navigation and copy are real. Choosing a card does not switch **Resume document** structure—all paths open the same editor and snapshot.
_Avoid_: Template (alone—still reserved for a future multi-layout product sense)

**Contact link row**:
A sidebar row with icon, label, and URL; supports inline URL edit and optional delete.
_Avoid_: Tag (ambiguous with status/employment tags)

**Skill group**:
A **Resume document** block under 专业技能: one major title and multiple skill lines with add/remove controls.
_Avoid_: Skill section, category (generic)

**Experience item**:
One job block: dates, title, company, project name, and bullet list with add/remove controls.

**Education item**:
One education block in the sidebar under 教育经历: degree title, school/major line, and period line, with add/remove controls.
_Avoid_: Education entry, school block (ambiguous)