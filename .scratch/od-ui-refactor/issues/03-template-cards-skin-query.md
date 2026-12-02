# 03: Template card (marketing) 与 skin 查询参数

**What to build:** 实现三张 **Template card (marketing)**（简洁单栏、双栏专业为 Free 主推荐、创意侧栏为 Pro 展示锁定样式），卡片点击进入 `/editor` 并可携带 `?skin=classic|two|creative`。提供纯函数将 `skin` 解析为顶栏展示用模板名（**UI locale** 文案），且**不**改变 **Resume snapshot** 或 **Resume document** DOM。

**Blocked by:** 01 — Doodle 设计 token 与营销层基础样式；02 — 营销壳共享组件

**Status:** ready-for-agent

- [ ] 创意侧栏卡片具备 OD 式 Pro/锁定装饰；点击仍进入编辑器且功能不受限
- [ ] 双栏专业在视觉上为推荐 Free 卡；三卡缩略图为静态示意即可
- [ ] `skin` 非法或缺失时有合理默认（推荐默认 `two`）
- [ ] 为 skin 解析逻辑添加 Vitest 覆盖（与 `lib/i18n/ui-locale.test.ts` 同级 seam）
- [ ] `EditorEntryLink` 预加载行为保持不变