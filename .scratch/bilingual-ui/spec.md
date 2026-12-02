Status: ready-for-agent

# Bilingual UI (en / zh-CN)

## Problem Statement

Easy Resumes today ships a Chinese-first **Editor chrome** (toolbar, dialogs, home page) and a single Chinese **Default resume**, while the product should welcome English-speaking visitors without forcing a full product rewrite. Users who already have drafts in localStorage expect the interface to stay familiar after an upgrade. **Resume document** body text must remain entirely under the user’s control: changing language must not replace, re-seed, or machine-translate their résumé content.

There is no persisted **UI locale**, no English **Default resume**, and no shared catalog for strings emitted both in React and in imperative DOM code (`dom-rebind`, save/load messages). Switching language is therefore impossible without either duplicating strings or leaving embedded Chinese controls inside an otherwise English shell.

## Solution

Introduce **UI locale** as a client-only preference (`en` or `zh-CN`), defaulting to `en` for new visitors. Wire **Editor chrome**, the home page, dialogs, and accessibility attributes on in-document controls through **i18next + react-i18next** with a single namespace (`app`). Provide two static **Default resume** assets—English at the canonical `default-resume.json` path, Chinese at `default-resume.zh-CN.json`—built from separate seed HTML with identical structure. When the user switches **UI locale**, update chrome immediately via `refreshEditorChromeInDom` without remounting or replacing **Resume document** HTML. Reset and empty-editor bootstrap load the **Default resume** matching the current **UI locale**. Set `document.documentElement.lang` and PDF/print export language to follow **UI locale**. Run a one-time migration: if `resumeData` exists and `uiLocale` was never stored, set **UI locale** to `zh-CN`.

## User Stories

### Discovery and defaults

1. As a first-time visitor, I want the home page and editor shell in English by default, so that I can use the product without reading Chinese.
2. As a first-time visitor with no saved draft, I want the editor to load the English **Default resume** when my **UI locale** is `en`, so that the starter content matches my language choice.
3. As a first-time visitor with **UI locale** `zh-CN` and no saved draft, I want the Chinese **Default resume**, so that I get the familiar Chinese template.
4. As a returning user who already had a Chinese UI and a `resumeData` draft before this feature, I want **UI locale** migrated once to `zh-CN` when no `uiLocale` key exists, so that my experience does not suddenly flip to English.
5. As a returning user who explicitly chose English later, I want my `uiLocale` choice respected on reload, so that migration does not override an intentional preference.

### UI locale switching

6. As an editor user, I want a compact control (e.g. EN | 中文) in the toolbar to switch **UI locale**, so that I can change language without leaving the editor.
7. As an editor user, I want **UI locale** saved to localStorage when I switch, so that my choice persists across sessions.
8. As an editor user, I want toolbar labels, buttons, and loading states to update immediately when I switch **UI locale**, so that the React **Editor chrome** matches my selection.
9. As an editor user, I want in-document control labels (`title`, `aria-label`, “+ 增加” buttons, placeholders for new rows, drag handles, etc.) to update when I switch **UI locale** without losing my **Resume document** content, so that accessibility and hints stay consistent with the shell.
10. As an editor user, I want switching **UI locale** not to modify the HTML inside `#resume` except for **Editor chrome** strings that are part of the template chrome, so that my written bullets, names, and sections stay unchanged.
11. As an editor user, I want confirm/alert dialogs (save, load, reset, export errors) to appear in my current **UI locale**, so that critical actions are understandable.

### Home and marketing shell

12. As a visitor on the home page, I want headline, subcopy, and entry buttons in my **UI locale**, so that marketing matches the editor.
13. As a visitor, I want **UI locale** on the home page to stay consistent with the editor when I navigate between `/` and `/editor`, so that I do not re-select language on every page.

### Default resume and reset

14. As an editor user, I want **Reset template** to fetch `/default-resume.json` when **UI locale** is `en`, so that reset gives an English starter résumé.
15. As an editor user, I want **Reset template** to fetch `/default-resume.zh-CN.json` when **UI locale** is `zh-CN`, so that reset gives a Chinese starter résumé.
16. As an editor user, I want reset confirmation copy in my **UI locale**, so that I understand data loss risk before confirming.
17. As an editor user, I want the English **Default resume** to mirror the structure of the existing Chinese seed (sections, rows, controls layout) with faithful English translations, so that layout parity is preserved across languages.
18. As an editor user, I want editor-only strings embedded in default seed HTML (delete buttons, drag titles in the bundled snapshot) to be correct for each locale’s asset, so that a freshly reset document’s chrome matches **UI locale** even before a language switch.

### Persistence and snapshots

19. As an editor user, I want my draft to continue using a single `resumeData` localStorage key with unchanged **Resume snapshot** shape (`version`, `savedAt`, `html`, `photo`), so that existing JSON files and backups remain valid.
20. As an editor user, I want downloaded/uploaded JSON files to remain free of a `locale` field in v1, so that the format stays stable and portable.
21. As an editor user, I want loading a JSON file from disk to show the file’s content regardless of **UI locale**, while **Editor chrome** follows **UI locale**, so that mixed-language workflows remain possible.

### Export, print, and accessibility

22. As an editor user, I want the root `html` `lang` attribute to reflect my **UI locale**, so that assistive tech and browser heuristics are correct.
23. As an editor user, I want PDF export (and print when enabled) to set the cloned document’s `lang` from **UI locale**, not a hardcoded `zh-CN`, so that export metadata matches the UI language.
24. As an editor user, I want preview/print/PDF output to still strip **Editor chrome** and show only the **Resume document**, so that export behavior is unchanged aside from `lang`.

### Imperative editor behaviors

25. As an editor user adding a new experience block, I want new row buttons and delete hints created by `dom-rebind` to use the active **UI locale**, so that dynamically added UI matches the toolbar language.
26. As an editor user adding contact rows from presets, I want preset labels introduced in the current **UI locale** where those labels are part of **Editor chrome**, so that new sidebar controls are not stuck in Chinese.
27. As an editor user editing employment status or placeholders, I want default placeholder text for empty chrome fields to follow **UI locale**, so that empty states are not language-mismatched.

### Build and deploy

28. As a maintainer, I want the build pipeline to emit both default JSON files from separate seed HTML inputs, so that static export serves both assets at predictable URLs.
29. As a maintainer, I want English to keep the canonical `/default-resume.json` path for preload and existing constants, so that downstream references remain stable for the primary English default.
30. As a maintainer, I want i18n resource files for `en` and `zh-CN` under one namespace `app`, so that translators and agents have a single catalog for shell strings.

### Metadata and polish

31. As a visitor, I want page title/description (where surfaced) to follow **UI locale** when practical in v1, so that browser tabs match the visible language.
32. As an English UI user, I want section headings in the English **Default resume** to use agreed labels (e.g. Summary, Work Experience, Skills, Education) aligned with Chinese blocks, so that the translated template reads naturally.

### Explicit non-goals (user-visible)

33. As an editor user, I understand that changing **UI locale** does not translate my existing résumé paragraphs, so that I am not surprised by automatic content rewrites.
34. As an editor user, I understand that v1 does not add per-snapshot locale metadata, so that language of my content is independent of **UI locale** in saved files.

## Implementation Decisions

### Architecture and libraries

- Adopt **ADR-0004**: **i18next** core plus **react-i18next** for React surfaces; one shared i18next instance imported by non-React modules (`dom-rebind`, snapshot helpers, export) so all **Editor chrome** strings share the `app` namespace.
- Keep **static export** (`output: 'export'`): no locale in URL paths, no `next-intl` App Router segmentation, no server-stored preference.
- Supported **UI locale** values: exactly `en` and `zh-CN`.

### Persistence

- Continue **Resume snapshot** persistence under the existing `resumeData` key; schema unchanged in v1 (no `locale` field on snapshot JSON).
- Introduce a separate localStorage key `uiLocale`; when absent, treat effective default as `en` except where migration applies.
- **One-time migration** on client init (before or as part of i18n init): if `resumeData` is present and `uiLocale` has never been stored, write `uiLocale` = `zh-CN` once. Do not re-run if the user later clears only `uiLocale`. Fresh users with no `resumeData` keep default `en`.

### i18n catalog and React integration

- Single namespace `app` with per-locale JSON (or TS) resource bundles for `en` and `zh-CN`.
- Wrap the app (or editor + home subtrees) with `I18nextProvider` / `useTranslation` patterns consistent with react-i18next docs; initialize language from resolved `uiLocale` after migration.
- Home page strings, editor toolbar, preview dialog chrome, and shared `appAlert` / `appConfirm` copy move to translation keys.
- Page metadata/title: update on the client or via layout hooks in v1 using the same catalog keys where feasible (no requirement for per-locale static routes).

### Toolbar locale control

- Add a compact **UI locale** switcher on the editor toolbar (e.g. segmented **EN | 中文** or equivalent minimal control).
- On change: persist `uiLocale`, call `i18n.changeLanguage`, re-render React chrome, invoke `refreshEditorChromeInDom` on the live `#resume` tree.

### DOM chrome refresh

- Implement `refreshEditorChromeInDom` as the single imperative entry point that updates in-document **Editor chrome** without replacing user content: walk known selector/hint classes and update `title`, `aria-label`, visible button text, and placeholder defaults produced by `dom-rebind` factories, using the same `app` namespace keys (or thin wrappers around `i18n.t`).
- New nodes created after locale switch must read the current language at creation time (existing `dom-rebind` call sites use i18n rather than hardcoded Chinese literals).

### Default resume assets

- Maintain two seed HTML sources: existing Chinese-aligned seed (for `default-resume.zh-CN.json`) and a new English seed that is a faithful structural translation of the Chinese seed, including chrome strings baked into the snapshot HTML.
- Extend `build:default-resume` (or equivalent Node script) to write `public/default-resume.json` (English) and `public/default-resume.zh-CN.json` (Chinese).
- English remains at `/default-resume.json` for preload on the editor route and for `DEFAULT_RESUME_JSON_PATH` semantics; introduce a resolver from **UI locale** → fetch path used by reset, first-load default fetch, and toolbar reset flow (consolidate duplicate reset logic between toolbar and snapshot module where practical).

### Editor bootstrap

- When no valid `resumeData` draft: fetch **Default resume** JSON for the current **UI locale** (not always Chinese).
- Preload hint on editor page should remain valid for the English canonical path; optionally add preload for Chinese asset or rely on fetch on demand—implementation may choose as long as reset and cold load meet latency expectations.

### `html lang` and export

- Set root `html lang` to `en` or `zh-CN` according to active **UI locale** after init and on locale change (replace today’s fixed `zh-CN` default in root layout).
- In PDF/print cloning (`export` module), propagate `document.documentElement.lang` (or **UI locale** mapping) into the export document instead of defaulting to `zh-CN`.

### Dependencies and build

- Add `i18next` and `react-i18next` to project dependencies; keep bundles tree-shaken and compatible with static export.
- `npm run build` continues to run default-resume generation before `next build`; both JSON artifacts must exist in `public/` for production export.

### Vocabulary

- Use **UI locale**, **Editor chrome**, **Resume document**, **Resume snapshot**, and **Default resume** per `GLOSSARY.md` in code comments and user-facing specs only where glossary terms help; user-facing strings come from i18n catalogs.

## Testing Decisions

### What makes a good test here

- Assert **observable behavior** at a public boundary: resolved **UI locale**, migration side effects, **Default resume** URL choice, and document `lang` after locale change—not internal i18next init order or individual translation file layout.
- Expected values for migration and path mapping come from ADR-0004 and this spec (independent of implementation).
- Avoid snapshot-testing entire locale JSON files; spot-check representative keys only if needed in integration tests.
- Do not test that every Chinese literal was removed from source; test that the seam contract holds for representative chrome refresh cases if DOM tests are added later.

### Modules under test (via agreed seams)

- Primary: a small **UI locale client module** (name TBD in implementation) exposing:
  - read/write `uiLocale` with `en` default;
  - one-shot migration when `resumeData` exists and `uiLocale` is missing;
  - `getDefaultResumePath(uiLocale)` → `/default-resume.json` or `/default-resume.zh-CN.json`.
- Secondary (optional, if tickets need it): `refreshEditorChromeInDom` with a jsdom fixture containing a minimal résumé fragment—assert `title`/`aria-label` after language change without asserting full catalog coverage.

### Prior art

- The repository currently has no committed unit or Playwright tests; this feature establishes the first test harness slice (likely Vitest with jsdom for the locale module). Playwright remains optional for end-to-end smoke (switch locale, body unchanged, reset fetches correct path) in a follow-up ticket if setup cost is deferred.

## Out of Scope

- Locales beyond `en` and `zh-CN`.
- URL-based locale routing, localized path segments, or `next-intl` middleware patterns.
- Adding `locale` (or similar) to **Resume snapshot** JSON or download filename conventions in v1.
- Automatic translation or replacement of user-authored **Resume document** HTML when **UI locale** changes.
- Server-side storage or sync of language preference.
- Localizing user-uploaded JSON content or inferring draft language from content.
- Separate drafts per **UI locale** (single `resumeData` remains).
- RTL or typographic theme changes per locale beyond existing fonts.
- Localizing README/repo docs as part of this feature (product UI only).

## Further Notes

- Authoritative design record: `docs/adr/0004-bilingual-ui-locale-and-default-resumes.md`.
- Domain terms: `GLOSSARY.md` entries **UI locale** and **Default resume**.
- Grilling consensus (frozen): toolbar **EN | 中文**; English default section titles example mapping (Summary, Work Experience, Skills, Education); metadata may follow **UI locale** on client in v1.
- After v1, a follow-up ADR would be needed for snapshot `locale` or URL-based routing—explicitly not part of this spec.
- Consolidate duplicated reset/fetch-default flows between toolbar and `snapshot` module while touching this work to prevent locale-aware drift.