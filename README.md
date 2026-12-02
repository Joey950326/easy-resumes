# Easy Resumes

**English** | [简体中文](README.zh-CN.md)

Edit a two-column résumé in the browser, preview it, and export a PDF. Your data stays on this machine.

## Contents

- [Features](#features)
- [Getting started](#getting-started)
- [Using the editor](#using-the-editor)
- [Where your data lives](#where-your-data-lives)
- [Build](#build)
- [Project layout](#project-layout)

## Features

- Two-column résumé: main column plus a dark sidebar
- Inline editing for the intro, experience, skills, education, and contact rows
- Profile photo upload (kept in the snapshot, not sent to a server)
- Preview that matches the document you export
- **Export PDF** from the toolbar, and **Print / Save as PDF** from the browser
- Sidebar links (email, website, GitHub, and others) stay clickable in the exported PDF
- Save a JSON snapshot to disk and to `localStorage`; load a file back; reset to the bundled template

## Getting started

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The editor is at [/editor](http://localhost:3000/editor).

## Using the editor

| Action | What it does |
| --- | --- |
| Edit text in place | Click a field in the résumé and type |
| Preview | Opens the same document without editor controls |
| Export PDF | Downloads a PDF rendered from the preview |
| Print / Save as PDF | Uses the browser print dialog |
| Save | Writes `localStorage` and downloads `resume.json` |
| Load | Reads a JSON file you pick. Nothing is uploaded |
| Reset template | Replaces the document with `default-resume.json` |

Add or remove experience items, skill lines, education entries, and sidebar links from the controls on the document. Those controls are omitted from preview, print, and PDF.

## Where your data lives

Résumé content never goes to a server for storage.

- **Save** stores the snapshot under the `localStorage` key `resumeData` and downloads a JSON file
- **Load** uses a file picker only
- **Reset** fetches the static asset `/default-resume.json`

Do not commit a personal `resume.json`.

## Build

The app is a static export (`output: 'export'` in `next.config.ts`).

```bash
npm run build
```

Host the `out/` folder on any static file host. You do not need a Node server for the editor.

Regenerate the bundled template after editing `lib/resume/default-resume-seed.html`:

```bash
npm run build:default-resume
```

## Project layout

| Path | Purpose |
| --- | --- |
| `/` | Landing page |
| `/editor` | Editor, preview, print, and PDF export |
| `lib/resume/` | Snapshot, DOM rebind, and PDF export |
| `GLOSSARY.md` | Domain terms |
