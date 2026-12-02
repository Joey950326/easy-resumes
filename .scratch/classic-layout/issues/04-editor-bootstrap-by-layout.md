# 04: 编辑器按 layout 启动与挂载

**What to build:** `/editor?skin=classic` 解析为 **Resume layout** `classic`：拉取 classic 默认快照、在 `#resume` 上设置 `data-layout`、挂载 classic seed HTML；`skin=two` 路径行为与改前一致。首屏恢复本地草稿仅在 `layoutId` 与当前入口一致时应用，否则走 classic 默认或明确提示（与 spec 一致）。

**Blocked by:** 01 — Resume snapshot 的 layoutId 契约；02 — 简洁单栏默认 seed 与构建产物

**Status:** ready-for-agent

- [ ] 从首页简洁单栏进入后看到单栏 DOM，而非双栏侧栏
- [ ] 无匹配草稿时加载 classic 默认 JSON（随 **UI locale**）
- [ ] `?skin=two` 与省略 skin 的默认双栏行为不变