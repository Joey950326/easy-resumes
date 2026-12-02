<div align="center">

# Easy Resumes

**English** · [简体中文](README.zh-CN.md)

[Introduction](#introduction) • [Features](#features) • [Screenshots](#screenshots) • [Getting started](#getting-started) • [Editor](#using-the-editor) • [Privacy](#where-your-data-lives) • [Build](#build)

![Node.js 20+](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Static export](https://img.shields.io/badge/Deploy-static%20export-646CFF?style=flat-square)

![Dual-column editor with toolbar and inline editing](docs/readme/editor-dual-column.png)

</div>

---

### Table of Contents

- [Introduction](#introduction)
- [Features](#features)
- [Screenshots](#screenshots)
- [Getting started](#getting-started)
- [Using the editor](#using-the-editor)
- [Where your data lives](#where-your-data-lives)
- [Build](#build)
- [Project layout](#project-layout)
- [Domain terms](#domain-terms)

---

# Introduction

> Résumé tools love the cloud. So do privacy policies.  
> Easy Resumes keeps the document on **your** machine: edit in the browser, preview, print, or export PDF—no account, no upload queue.

**Easy Resumes** is a local-first résumé editor built with [Next.js](https://nextjs.org/) and a static export. The marketing home page lets you pick a template card; the real editor opens a WYSIWYG **resume document** with **editor chrome** (toolbars and controls) that never appears in export.

Design ideas we optimize for:

- **Your résumé, your machine.** Snapshots live in `localStorage` and files you choose. Nothing is sent to a server for storage.
- **WYSIWYG export.** Preview, browser print, and PDF export use the same DOM after chrome is stripped.
- **Bilingual shell, your words.** **UI locale** (toolbar, home page) toggles **EN** / **中文**; the text inside the résumé is always yours.
- **Layouts that match the product.** Dual-column (`two`) and classic single-column layouts each have locale-specific default snapshots.

See [GLOSSARY.md](GLOSSARY.md) for domain terms used in the codebase.

# Features

- **Template home** — preview classic, dual-column, and showcase cards; open the editor from a card.
- **Dual-column résumé** — main column plus a dark sidebar for contacts and skills.
- **Classic single-column layout** — hierarchy and dividers for one-page applications.
- **Inline editing** — intro, experience, skills, education, and contact link rows.
- **Profile photo** — stored inside the snapshot (Data URL), not uploaded.
- **Preview** — same document without editor controls.
- **Export PDF** — toolbar action via client-side rendering.
- **Print / Save as PDF** — browser print dialog.
- **Clickable links in PDF** — sidebar email, website, GitHub, and similar rows stay links when exported.
- **Save / load / reset** — JSON snapshot to disk and `localStorage`; load from file picker; reset to bundled **default resume** per locale.

# Screenshots

<div align="center">

| Home — pick a template | Dual-column editor |
| --- | --- |
| ![Home page template grid](docs/readme/home.png) | ![Dual-column editor](docs/readme/editor-dual-column.png) |

*Screenshots: English UI, 1440×900 viewport, real app CSS (no injected overrides). Regenerate: `node scripts/verify-readme-screenshot-styles.mjs` then `node scripts/capture-readme-screenshots.mjs` while `npm run dev` is running.*

</div>

Classic layout in the editor:

![Classic single-column editor](docs/readme/editor-classic.png)

# Getting started

**Prerequisites:** [Node.js](https://nodejs.org/) 20 or newer.

```bash
git clone <your-fork-url> easy-resumes
cd easy-resumes
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The editor is at [/editor](http://localhost:3000/editor); template cards on the home page pass `skin` query params (e.g. `?skin=two`, `?skin=classic`).

Run tests:

```bash
npm test
```

# Using the editor

| Action | What it does |
| --- | --- |
| Edit text in place | Click a field in the résumé and type |
| Preview | Opens the same document without editor controls |
| Export PDF | Downloads a PDF rendered from the preview |
| Print / Save as PDF | Uses the browser print dialog |
| Save | Writes `localStorage` and downloads `resume.json` |
| Load | Reads a JSON file you pick. Nothing is uploaded |
| Reset template | Replaces the document with the bundled default for your UI locale |

Add or remove experience items, skill lines, education entries, and sidebar links from the controls on the document. Those controls are omitted from preview, print, and PDF.

# Where your data lives

Résumé content is **never** stored on a server.

| Mechanism | Behavior |
| --- | --- |
| **Save** | Stores the snapshot under `localStorage` key `resumeData` and downloads JSON |
| **Load** | File picker only |
| **Reset** | Fetches static assets `default-resume.json` (EN) or `default-resume.zh-CN.json` (中文) |
| **UI locale** | Stored under `uiLocale` on the client |

Do not commit a personal `resume.json`.

# Build

The app is a **static export** (`output: 'export'` in `next.config.ts`).

```bash
npm run build
```

Host the `out/` directory on any static file host. You do not need a Node server for the editor.

Regenerate bundled default snapshots after editing seed HTML:

```bash
npm run build:default-resume
```

# Project layout

| Path | Purpose |
| --- | --- |
| `/` | Landing page and template cards |
| `/editor` | Editor, preview, print, and PDF export |
| `lib/resume/` | Snapshot, DOM rebind, and PDF export |
| `lib/i18n/` | UI locale and default résumé paths |
| `docs/readme/` | English README screenshots |
| `docs/readme/zh-CN/` | 简体中文 README screenshots |
| `GLOSSARY.md` | Domain terms |

# Domain terms

Short names used in issues and code: **Resume document**, **Editor chrome**, **Resume snapshot**, **UI locale**, **Default resume**, **Resume layout**. Definitions: [GLOSSARY.md](GLOSSARY.md).

---

<div align="center">

**Refresh README screenshots** (optional, for maintainers):

```bash
npx playwright install chromium
npm run dev
# another terminal:
npx --yes -p playwright@1.49.1 node scripts/verify-readme-screenshot-styles.mjs http://localhost:3000
npx --yes -p playwright@1.49.1 node scripts/capture-readme-screenshots.mjs http://localhost:3000
```

</div>