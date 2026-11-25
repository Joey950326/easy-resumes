# Next.js full stack replaces Python dev server

We run the app as a Next.js project with Route Handlers instead of `dev_server.py` and `python -m http.server`. Static assets and the editor are served by Next; `POST /api/resume` (and related routes) replace the Python `POST /api/resume` that wrote `resume.json`.

**Why:** One toolchain (npm/Husky/commitlint already in repo), no parallel Python process, and room to grow APIs later without a second server.

**Considered:** Keep Python only for file writes during local dev — rejected in favor of a single runtime the user chose explicitly.

**Consequences:** Next replaces Python for **serving the app** in dev and build output. Résumé persistence is **not** server-side (see ADR-0002): deploy as static export; no resume upload/write API.