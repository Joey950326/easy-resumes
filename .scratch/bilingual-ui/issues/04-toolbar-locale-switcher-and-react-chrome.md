# 04: 工具栏语言切换与 React Editor chrome

**What to build:** 在编辑器工具栏提供紧凑 **EN | 中文**（或同等）**UI locale** 切换；将工具栏、加载态、`appAlert` / `appConfirm`、预览对话框等 React **Editor chrome** 迁入 `app` 命名空间文案。切换时即时 `changeLanguage`、持久化 `uiLocale`、更新 `html lang`；不需二次确认。切换不改变 `#resume` 内用户正文。在切换回调中调用 `refreshEditorChromeInDom`（05 实现前可为 no-op 或最小 stub，05 完成后须生效）。

**Blocked by:** 02 — i18next 基础设施与壳层初始化

**Status:** ready-for-agent

- [ ] 工具栏可见语言切换；选 EN / 中文 后工具栏与对话框文案即时切换
- [ ] `uiLocale` 写入 localStorage，刷新后保持
- [ ] 切换后 `#resume` 内已编辑正文未自动替换或翻译
- [ ] 草稿恢复确认、加载成功/失败、重置确认等使用当前 **UI locale** 文案
- [ ] 语言切换会触发 DOM chrome 刷新钩子（与 05 对接）