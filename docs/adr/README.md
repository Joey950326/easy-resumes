# Architecture Decision Records (ADR)

Numbered decision files live in this directory (`0001-<slug>.md`, …). Skills read relevant ADRs before changing behavior in that area.

- [0001-nextjs-fullstack-replaces-python.md](./0001-nextjs-fullstack-replaces-python.md) — Next replaces `dev_server.py` for serving the app
- [0002-client-only-resume-persistence.md](./0002-client-only-resume-persistence.md) — localStorage + local JSON only; no server resume storage
- [0003-experience-item-drag-reorder.md](./0003-experience-item-drag-reorder.md) — SortableJS + DOM rebind for Experience item, Skill group, and Education item order in the editor
- [0004-bilingual-ui-locale-and-default-resumes.md](./0004-bilingual-ui-locale-and-default-resumes.md) — i18next UI locale, dual default snapshots, client-only preference