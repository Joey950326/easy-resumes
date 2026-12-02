Status: ready-for-agent

# Classic single-column Resume layout

## Problem Statement

The **简洁单栏** marketing card currently opens `/editor?skin=classic` but mounts the same dual-column **Resume document** as **双栏专业**. Users expect a real single-column layout (OpenDesign `tpl-classic` look) with the same editing capabilities as the dual-column product, identified distinctly by **layout id** in snapshots. **双栏专业**, creative Pro toast, and doodle marketing chrome must not regress.

## Solution

Introduce **Resume layout** `classic` alongside existing `two`:

- New classic seed HTML (en + zh-CN), built to `public/default-resume.classic.json` and `public/default-resume.classic.zh-CN.json`.
- Extend `ResumeSnapshot` with `layoutId: "two" | "classic"`; bump parser to `version: 2` (missing `layoutId` on v1 → `"two"`).
- Editor bootstraps from `?skin=` → `layoutId`; loads draft only when `layoutId` matches; reset/save/export use current layout.
- New `resume-document-classic.css` (+ export branch) scoped to `#resume[data-layout="classic"]`; do **not** change dual-column CSS rules.
- `dom-rebind` branches on `layoutId`; reuse shared class names (`job-item`, `skill-group`, etc.) where interactions align; dual-column branch unchanged.

Out of scope: layout switcher in editor, cross-layout content migration, creative layout, changing dual-column visuals.

## User stories

1. As a visitor, I choose **简洁单栏** and see a single-column résumé, not the dual-column grid.
2. As an editor user on classic, I have the same interactions as on two (photo, contacts, jobs, skills, education, drag-reorder, save/load, preview, PDF).
3. As an editor user, saved JSON includes `layoutId` so layouts are strictly distinguished.
4. As an editor user loading a file, if `layoutId` does not match the current entry layout, I get a clear refusal (no silent wrong DOM).
5. As an editor user with only a dual-column draft in localStorage, entering classic does not apply that draft without confirmation and layout match.
6. As an editor user on dual-column, behavior and export match pre-feature baseline (regression).

## Acceptance criteria

### Classic layout

- [ ] `/editor?skin=classic` mounts classic DOM and classic default when no matching draft
- [ ] Visual reference: OpenDesign `tpl-classic` (header, contact row, dividers, section hierarchy)
- [ ] `layoutId: "classic"` on save; reload preserves layout

### Dual-column unchanged

- [ ] `/editor?skin=two` or default two behavior unchanged
- [ ] `resume-document.css` / dual export rules unchanged in effect

### Interactions (classic parity)

- [ ] Photo upload/delete, contact links, job add/remove/drag, skill groups, education drag
- [ ] Reset loads classic default for UI locale
- [ ] Export PDF/preview: classic styling; no editor chrome

### Persistence guards

- [ ] v1 snapshots → `layoutId: "two"`
- [ ] Load JSON with mismatched `layoutId` → error dialog, no apply
- [ ] localStorage draft with `layoutId: "two"` not auto-applied on classic entry (per confirm/mismatch rules)

## Tickets

Implementation issues: `.scratch/classic-layout/issues/` (`01`–`07`).

| # | Title | Blocked by |
|---|--------|------------|
| 01 | Snapshot layoutId contract | — |
| 02 | Classic seeds + default JSON | 01 |
| 03 | Classic styles + export CSS | 02 |
| 04 | Editor bootstrap by layout | 01, 02 |
| 05 | dom-rebind classic branch | 02, 04 |
| 06 | Load/save layout guards | 01, 04 |
| 07 | Spec regression acceptance | 03, 05, 06 |

## Implementation seams (order)

1. **Types & parse** — `ResumeSnapshot` + `parseResumeSnapshotJson` validation (`layoutId`, version 2).
2. **Seeds & build** — `default-resume-seed.classic.*.html`, extend `build-default-resume.mjs`, paths resolver `getDefaultResumePath(locale, layoutId)`.
3. **Styles** — `resume-document-classic.css`, export CSS builder branch for classic only.
4. **Editor bootstrap** — `resume-editor-shell`: resolve layout from search params; fetch correct default; draft restore checks `layoutId`.
5. **Rebind** — `dom-rebind.ts` (or split): `layoutId === "classic"` path; leave `two` path untouched.
6. **Tests** — `template-skin` + snapshot parse/layout guards (Vitest).

## Grill record (2025-12-02)

- Q1–Q7, Q8–Q13: as recommended in chat; Q3 = new seed + branched rebind, OD `tpl-classic` visuals.