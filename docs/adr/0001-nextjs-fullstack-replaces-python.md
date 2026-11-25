# Next.js full stack replaces Python dev server

We run the app as a Next.js project instead of `dev_server.py` and `python -m http.server`. The editor is served by Next in development and as a static export in production. There is no server-side résumé API: legacy `POST /api/resume` (which wrote `resume.json` on disk) was retired with the Python server (see ADR-0002).

**Why:** One toolchain (npm/Husky/commitlint already in repo), no parallel Python process, and room to grow APIs later without a second server.

**Considered:** Keep Python only for file writes during local dev — rejected in favor of a single runtime the user chose explicitly.

**Consequences:** Next replaces Python for **serving the app** in dev and build output. Résumé persistence is **not** server-side (see ADR-0002): deploy as static export; no resume upload/write API.