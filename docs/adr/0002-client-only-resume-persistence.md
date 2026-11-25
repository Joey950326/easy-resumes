# Client-only resume persistence

All résumé data stays on the user’s machine. The app persists via **localStorage** and user-managed **JSON files** (pick file to load, download to save). The server does not accept uploads of résumé JSON and does not write per-user snapshots to disk.

Static responses (HTML, JS, CSS, and public assets such as `default-resume.json`) are the only server role for the editor.

**Why:** Matches the original static-page model, simplifies hosting (no writable filesystem or user data on server), and keeps privacy on the client.

**Supersedes:** Any plan to keep `POST /api/resume` writing `resume.json` on the server (see ADR-0001 consequences).

**Consequences:** Next.js is used as a static site generator / static deploy (`output: 'export'` unless we add non-resume APIs later). Saving to a “project file” means browser download, not server-side `resume.json` in the repo.