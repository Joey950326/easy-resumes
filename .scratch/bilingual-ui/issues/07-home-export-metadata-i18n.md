# 07: 首页、导出 lang 与 metadata

**What to build:** 首页 `/` 标题、副文案、入口按钮随 **UI locale** 显示，且与编辑器共用同一 `uiLocale` 偏好（`/editor` 与 `/` 间不重选）。PDF/打印克隆文档的 `lang` 跟随 **UI locale**，不再写死 `zh-CN`。在 v1 可行范围内让 `metadata`（如浏览器标签 title/description）随 **UI locale** 更新（客户端方案即可）。补全 `app` 资源中首页与导出相关剩余 key。

**Blocked by:** 04 — 工具栏语言切换与 React Editor chrome

**Status:** ready-for-agent

- [ ] 首页英文/中文文案与 **UI locale** 一致；进入编辑器后语言一致
- [ ] 从首页切换语言（若本票在首页也暴露切换）或从编辑器切换后回到首页仍一致
- [ ] 导出/PDF（及启用时的打印）克隆根节点 `lang` 为 `en` 或 `zh-CN`
- [ ] 不在本票引入 URL locale 路由或 snapshot `locale` 字段
- [ ] `npm run build` 成功，静态 export 含双语 default JSON 与 i18n 资源