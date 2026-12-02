# 06: 营销文案补全与 spec 验收

**What to build:** 补全中英文营销与模板相关 i18n；对照 `.scratch/od-ui-refactor/spec.md` 完成行为回归确认（草稿恢复、保存/加载/重置/预览/导出、**UI locale** 不洗正文）。

**Blocked by:** 04 — 首页 OpenDesign 布局；05 — 编辑器 OpenDesign chrome

**Status:** ready-for-agent

- [ ] `en` / `zh-CN` 覆盖首页 Hero、三模板名称与描述、编辑器 hint（若有）
- [ ] `npm test` 全绿；`npm run build` 成功
- [ ] Spec「Behavioral regression」小节各项在实现说明或手工步骤中可验证通过
- [ ] 未实现 spec「Out of scope」中的多版式 DOM、Paywall、内容语言开关