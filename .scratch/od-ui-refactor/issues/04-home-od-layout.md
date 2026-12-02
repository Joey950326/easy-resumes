# 04: 首页 OpenDesign 布局

**What to build:** 访问 `/` 时，用户看到对齐 OD `#view-home` 的体验：sticky 品牌头、Hero（eyebrow / 标题 / 说明）、三列响应式 **Template card** 网格，文案随 **UI locale** 显示；任意卡片可进入编辑器。

**Blocked by:** 02 — 营销壳共享组件；03 — Template card 与 skin 查询参数

**Status:** ready-for-agent

- [ ] 布局断点：模板 grid 3 → 2 → 1 列与稿一致
- [ ] Hero 与品牌文案走 i18n `app` 命名空间
- [ ] 从首页进入 `/editor` 后 **UI locale** 与首页一致
- [ ] 不引入 Paywall 或假锁编辑能力