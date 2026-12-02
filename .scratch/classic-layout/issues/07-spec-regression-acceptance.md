# 07: Spec 验收与双栏回归

**What to build:** 对照 `.scratch/classic-layout/spec.md` 完成 classic 与双栏验收；补 Vitest（若 01–06 未覆盖）及 `npm test` / `npm run build` 全绿。确认创意 Pro toast、营销壳未因本 feature 回归。

**Blocked by:** 03 — 简洁单栏样式与导出 CSS；05 — dom-rebind 简洁单栏交互分支；06 — 保存 / 加载 / 重置的 layout 校验

**Status:** ready-for-agent

- [ ] Spec「Acceptance criteria」classic 与「Dual-column unchanged」项可勾选通过
- [ ] `npm test` 与 `npm run build` 成功
- [ ] 文档：spec 已反映实现（无需改 glossary，除非发现术语冲突）