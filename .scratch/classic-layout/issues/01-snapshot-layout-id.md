# 01: Resume snapshot 的 layoutId 契约

**What to build:** **Resume snapshot** 持久化与解析支持 `layoutId`（`two` | `classic`）及 `version: 2`；`version: 1` 且无 `layoutId` 时规范为 `two`。保存时写入当前 **Resume layout**；Vitest 覆盖解析与缺省迁移。此票不改编辑器 UI 与 DOM。

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `getResumeSnapshot` / 持久化路径写出 `layoutId`
- [ ] `parseResumeSnapshotJson` 校验非法 `layoutId` 失败路径明确
- [ ] v1 快照读入后内存模型为 `layoutId: "two"`
- [ ] 现有双栏相关测试仍通过