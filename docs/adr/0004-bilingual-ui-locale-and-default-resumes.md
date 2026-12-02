# Bilingual UI locale and per-locale default resumes

The product supports English and Chinese for **Editor chrome** and the home page, defaulting to English for new visitors. **Resume document** body text stays whatever the user edits; switching **UI locale** does not replace or translate the open résumé. Reset loads the **Default resume** that matches the current **UI locale** (`/default-resume.json` for English, `/default-resume.zh-CN.json` for Chinese).

**Why i18next + react-i18next (not URL-based next-intl routing):** The app ships as a static export (`output: 'export'`) and locale is chosen via toolbar + `localStorage`, not `/en/...` paths. A shared i18next instance keeps React UI and non-React editor code (`dom-rebind.ts`, `snapshot.ts` messages) on one catalog. Switching locale runs a DOM pass to refresh in-document **Editor chrome** strings (buttons, `title` / `aria-label`) without remounting the snapshot.

**Why dual static defaults:** **Default resume** seeds are translated HTML snapshots, not runtime i18n of a single file. English remains the canonical `/default-resume.json` path for preload and existing constants; Chinese is a sibling asset.

**Persistence (v1):** **Resume snapshot** JSON keeps `version`, `savedAt`, `html`, `photo` only—no `locale` field. Drafts use one `resumeData` key. **UI locale** uses a separate key; default `en`. Migration: if `resumeData` exists and **UI locale** was never stored, set `zh-CN` once so returning users keep a Chinese shell.

**Consequences:** Build script emits both default JSON files from separate seed HTML. `html lang` and PDF export follow **UI locale**. Add an ADR follow-up only if snapshot `locale` or URL-based routing is needed later.