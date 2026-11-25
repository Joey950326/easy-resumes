# Easy Resumes

Browser-based résumé editor built with **Next.js** (App Router), TypeScript, Tailwind, and shadcn/ui.

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The editor lives at **`/editor`**; the home page at **`/`** links into it.

## Build and deploy

Static export is enabled (`output: 'export'` in `next.config.ts`):

```bash
npm run build
```

Production assets land in **`out/`**. Host that folder on any static file host (no Node server required for the editor). `npm start` only applies if you disable static export; for ADR-0001 deploy **`out/`**, not `next start`.

## Routes

| Path | Purpose |
|------|---------|
| `/` | Landing page |
| `/editor` | Full résumé editor (toolbar, preview, print, PDF) |

There is no legacy `index.html` entry point; use the Next app only.

## Persistence (ADR-0002)

All user résumé data stays **on the client**:

- **Save:** writes `localStorage` key `resumeData` and downloads a JSON file (default name `resume.json`)
- **Load:** file picker only — the server does not read uploads
- **Reset:** fetches the bundled **`/default-resume.json`** static asset

The repository does **not** sync or store per-user `resume.json` on disk. Do not commit personal snapshots.

See [docs/adr/0002-client-only-resume-persistence.md](docs/adr/0002-client-only-resume-persistence.md).

## Default template asset

`public/default-resume.json` is the reset template (`{ version, savedAt, html, photo }`). Regenerate it after editing the seed HTML:

```bash
npm run build:default-resume
```

Seed markup lives in `lib/resume/default-resume-seed.html` (migrated from the former legacy page).

## Architecture notes

- [ADR-0001](docs/adr/0001-nextjs-fullstack-replaces-python.md) — Next replaces the old Python static dev server
- [ADR-0002](docs/adr/0002-client-only-resume-persistence.md) — client-only persistence
- [GLOSSARY.md](GLOSSARY.md) — domain terms