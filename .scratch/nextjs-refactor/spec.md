# Spec: Next.js + shadcn refactor (parity)

Status: agreed  
Scope: code refactor only; behavior and resume layout unchanged where possible.

## Decisions

- **Stack:** Next.js App Router, TypeScript, Tailwind, shadcn/ui, npm, existing Husky/commitlint.
- **Routes:** `/` minimal landing (shadcn marketing-lite); `/editor` full editor.
- **Deploy:** `output: 'export'` — static HTML/JS/CSS only; no resume APIs.
- **Persistence (ADR-0002):** `localStorage` + user download / file-picker JSON only; no server storage or upload.
- **Default template:** static `public/default-resume.json`; remove repo-root `resume.json` as a “synced” artifact.
- **Data shape:** Resume snapshot (`html` + `photo` Data URL) for phase 1; no structured model yet.
- **UI:** shadcn for editor chrome; resume column/sidebar CSS copied to stay visually aligned.
- **Editing:** contenteditable + migrated `ensure*` logic (hooks/effects).
- **PDF / print / preview:** port html2pdf + print paths; functional parity required, pixel tweaks OK in follow-ups.
- **Python:** remove `dev_server.py` after Next serves dev/build; replace `build_default_resume.py` with Node script generating `public/default-resume.json`.
- **Migration:** legacy `index.html` removed after phase 4 parity (ticket 07).

## Phases

1. **Scaffold** — `create-next-app`, shadcn, `/`, `/editor` shells.
2. **Resume document** — grid, sidebar bg, typography (YaHei/PingFang), structure from current template.
3. **Persistence** — save/load/reset, localStorage, JSON download/upload, fetch default JSON.
4. **Export** — preview dialog, print, PDF; strip editor chrome; retire `index.html`.

## Acceptance (editor)

- All sections: personal info, experience, skill groups, contact links, photo, employment status.
- Add/delete controls match current behavior.
- Save → localStorage + download JSON.
- Load → file picker only.
- Reset → `default-resume.json`.
- Preview / print / PDF: no editor UI; no black/blank page regressions.

## References

- `GLOSSARY.md`
- `docs/adr/0001-nextjs-fullstack-replaces-python.md`
- `docs/adr/0002-client-only-resume-persistence.md`
- Default seed: `lib/resume/default-resume-seed.html` + `scripts/build-default-resume.mjs`