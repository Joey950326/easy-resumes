# 06: 保存 / 加载 / 重置的 layout 校验

**What to build:** 工具栏加载 JSON、自动草稿与重置：校验快照 `layoutId` 与当前 **Resume layout**；不匹配则弹窗说明并拒绝挂载错误 DOM。重置在当前 layout 下拉取对应默认 JSON（`getDefaultResumePath` 含 layout）。保存文件与 localStorage 均含正确 `layoutId`。

**Blocked by:** 01 — Resume snapshot 的 layoutId 契约；04 — 编辑器按 layout 启动与挂载

**Status:** ready-for-agent

- [ ] 在 classic 入口加载 `layoutId: "two"` 的 JSON 被拒绝
- [ ] 在双栏入口加载 `layoutId: "classic"` 的 JSON 被拒绝
- [ ] Reset 在 classic / two 各自恢复对应默认模板
- [ ] 保存后重新打开同 layout 入口可恢复内容