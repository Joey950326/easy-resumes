Status: ready-for-agent

# OpenDesign UI refactor (home + editor chrome)

## Problem Statement

The marketing **home page** and **Editor chrome** still use a minimal shadcn-neutral shell. Product design exists in OpenDesign as prototype **在线简历编辑器** (single `index.html`, doodle theme). Stakeholders want the live app’s **home** and **editor shell** to match that design while keeping all existing editor behavior (inline edit, snapshot save/load, export, preview, reset, UI locale rules).

## Solution

Refactor **UI only** for `/` and `/editor`:

- Port **doodle** visual language (tokens, layout, components) from the OD artifact into the Next.js app via shared CSS variables and React components—not by embedding the 2k-line HTML page.
- Replace the home page with OD-style **hero + template card grid**.
- Restyle editor **topbar**, page background, and resume **paper frame** (wrapper only).
- Leave **Resume document** DOM, `resume-document.css`, snapshot pipeline, and `lib/resume/*` interaction logic unchanged.

Routing stays **`/` + `/editor`**. Optional query `?skin=classic|two|creative` affects **marketing labels only** (e.g. topbar template name), not snapshot or layout.

### Template cards (marketing)

| Card (OD id) | Label | Home tier | Product truth |
|--------------|-------|-----------|---------------|
| `classic` | 简洁单栏 | Free | Decorative thumbnail; same editor |
| `two` | 双栏专业 | Free, **featured** | Matches the one real **Resume document** |
| `creative` | 创意侧栏 | **Pro display** | Locked visual on home only; click still enters editor |

- **Pro display**: lock badge / dashed card styling per OD on **creative** only. No paywall dialog, no resume lock overlay, no export/print lock icons in editor.
- Clicking any card (including creative) navigates to `/editor` with full functionality (**Q8 option B**).

No second **UI locale** for “content language.” Only existing **UI locale** switch, restyled as OD pill control.

Toolbar retains all current actions (export, preview, save, load, reset; print behind existing flag). Restyle to match OD; do not remove features for pixel parity with the mock.

## Design reference

- OpenDesign project: **在线简历编辑器** (`index.html`, ~76 KB).
- Preview tokens: `--bg #fff8d7`, `--accent #ff6b00`, `--font-display` / Comic Sans MS stack, template grid, editor topbar, `resume-paper` outer chrome.
- OD views: `#view-home`, `#view-editor` (reference layout only).

## User stories

### Home

1. As a visitor, I see OD-style branding, hero, and three template cards in my **UI locale**.
2. As a visitor, I understand **双栏专业** is the free layout that matches the real product (featured).
3. As a visitor, I see **创意侧栏** as Pro/locked on the card only, but I can still open the editor from it.
4. As a visitor, **UI locale** on home persists and matches `/editor`.

### Editor chrome

5. As an editor user, I see OD-style topbar (back to home, template title from `skin`, toolbar, locale pill).
6. As an editor user, I keep every existing interaction: draft restore, default resume, edit, save, load file, reset, preview, export PDF.
7. As an editor user, switching **UI locale** still does not replace my résumé body (ADR / bilingual spec).
8. As an editor user, I do not see paywall, premium banner, or locked export in the editor.

### Export

9. As an editor user, PDF/print output still excludes **Editor chrome** and matches pre-refactor content layout.

## Acceptance criteria

### Visual (home)

- [ ] Sticky header, brand mark, locale pill match OD structure.
- [ ] Hero eyebrow, title, lead copy (i18n).
- [ ] Template grid: 3 → 2 → 1 columns at OD breakpoints.
- [ ] Creative card: Pro tag + lock styling per OD `is-locked`.
- [ ] Two card: Free, visually primary recommendation.

### Visual (editor)

- [ ] Warm page background and centered stage.
- [ ] Topbar layout aligned with OD (back, meta, action group, locale).
- [ ] Resume **outer** frame (border-radius, shadow) aligned with OD `resume-paper` wrapper; inner `#resume` unchanged.
- [ ] Optional editor hint bar (click-to-edit), copy truthful about real behavior.

### Behavioral regression

- [ ] All toolbar handlers unchanged (smoke: save, load, reset, preview, export).
- [ ] `EditorEntryLink` preload behavior preserved.
- [ ] `?skin=` does not change snapshot HTML structure.
- [ ] No new payment or gating flows.

## Out of scope

- Multiple **Resume document** layouts (`tpl-classic`, `tpl-two`, `tpl-creative` DOM).
- Paywall dialog, `state.premium`, export lock behavior.
- Content-language switch / sample data swap from OD mock.
- Replacing shadcn primitives entirely; map variants to doodle tokens where practical.

## Tickets

Implementation issues: `.scratch/od-ui-refactor/issues/` (`01`–`06`, work the frontier by **Blocked by**).

| # | Title | Blocked by |
|---|--------|------------|
| 01 | Doodle design tokens | — |
| 02 | Marketing chrome primitives | 01 |
| 03 | Template cards + `?skin=` | 01, 02 |
| 04 | Home OD layout | 02, 03 |
| 05 | Editor chrome OD layout | 01, 02, 03 |
| 06 | i18n + spec acceptance | 04, 05 |

## Implementation notes

1. Add doodle CSS variables to global theme (map to Tailwind if used).
2. New components: `TemplateGrid`, `TemplateCard`, shared `MarketingHeader`, `LocalePill` (wrapper over `LocaleSwitcher`).
3. Refactor `home-page-client.tsx`, `editor-page-client.tsx`; thin changes to `editor-toolbar.tsx` layout/classes only.
4. Extend `lib/i18n/locales/*.json` for home hero and template names/descriptions.
5. Optional ADR if token strategy is controversial; otherwise spec-only.

## Grill decisions (record)

- Q1: One Pro template for **display** only (creative).
- Q2–Q6, Q8–Q12: As recommended in chat (2025-12-02).
- Q7: Real template = free (双栏); creative = Pro display.