# 06: 按 UI locale 重置模板

**What to build:** **重置模板** 在用户确认后按当前 **UI locale** 获取对应 **Default resume**（`en` → `/default-resume.json`，`zh-CN` → `/default-resume.zh-CN.json`）。合并工具栏与 `snapshot` 模块中重复的默认拉取/重置逻辑，避免 locale 分支漂移。重置确认与成功提示使用当前 **UI locale**。

**Blocked by:** 03 — 双 Default resume 与按 locale 冷启动；04 — 工具栏语言切换与 React Editor chrome

**Status:** ready-for-agent

- [ ] **UI locale** 为 `en` 时重置加载英文种子快照
- [ ] **UI locale** 为 `zh-CN` 时重置加载中文种子快照
- [ ] 重置后 localStorage 草稿策略与现产品约定一致（清除或覆盖 `resumeData`，与改前行为对齐）
- [ ] 仅从一处维护「按 locale 取 default JSON」逻辑，toolbar 与 snapshot 共用
- [ ] 重置失败时错误提示为当前 **UI locale**