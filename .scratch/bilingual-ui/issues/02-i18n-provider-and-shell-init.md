# 02: i18next 基础设施与壳层初始化

**What to build:** 安装 **i18next + react-i18next**，建立单 namespace `app` 的 `en` / `zh-CN` 资源，暴露 imperative 侧与 React 侧共用的 i18n 实例。在应用 Provider 中于启动时解析 **UI locale**（调用 01 的迁移与读取），执行 `changeLanguage` 并与 `uiLocale` localStorage 同步。将根 `html` 的 `lang` 从固定 `zh-CN` 改为跟随 **UI locale**（初始挂载与后续变更）。本票可先迁移少量占位文案以证明通路，不要求覆盖全部 Editor chrome。

**Blocked by:** 01 — UI locale 模块与测试脚手架

**Status:** ready-for-agent

- [ ] 依赖 `i18next`、`react-i18next` 已加入且 `next build` / static export 仍成功
- [ ] `en` 与 `zh-CN` 各有一份 `app` namespace 资源；imperative 代码可 `import` 同一实例并 `t('...')`
- [ ] 冷启动：执行 01 迁移逻辑后加载对应语言；`document.documentElement.lang` 为 `en` 或 `zh-CN`
- [ ] 切换语言 API（供后续票调用）能 `changeLanguage` 并写回 `uiLocale`
- [ ] 01 中已有单元测试仍通过；本票不破坏现有编辑器加载流程