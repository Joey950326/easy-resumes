# Easy Resumes

Browser-based resume editor: users edit a two-column **Resume document**, export to PDF or print, and persist via **Resume snapshot** files.

## Language

**Resume document**:
The printable two-column layout (main column + dark sidebar) that should stay visually aligned with the original single-page editor.
_Avoid_: Template, CV layout (use only in user-facing copy if needed)

**Editor chrome**:
Toolbars, dialogs, add/delete controls, and other UI that does not appear in export. May use shadcn; must be stripped before preview, print, and PDF.
_Avoid_: Chrome (browser), shell (too vague)

**Resume snapshot**:
Persisted state as JSON: résumé markup plus optional photo Data URL. Stored only on the client (localStorage and user-chosen files); never sent to the server for storage.
_Avoid_: Resume data model (reserved for a possible future structured schema)

**Default resume**:
The bundled `default-resume.json` static asset used by 重置模板. Fetched from the site origin, not from user upload.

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