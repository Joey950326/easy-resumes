# 05: dom-rebind 国际化与 refreshEditorChromeInDom

**What to build:** 将 `dom-rebind`（及紧密相关的 snapshot/常量用户提示）中硬编码中文 **Editor chrome** 改为当前 **UI locale** 的 i18n 调用；实现 `refreshEditorChromeInDom`，在语言切换时不重载快照即可更新文档内控件的 `title`、`aria-label`、可见按钮文案（含拖拽把手、删除提示、「+ 增加」类按钮、新增块时的模板字符串）。新增经历/技能/教育/联系行等动态创建的控件在创建时读取当前语言。

**Blocked by:** 02 — i18next 基础设施与壳层初始化；04 — 工具栏语言切换与 React Editor chrome

**Status:** ready-for-agent

- [ ] 切换 **UI locale** 后，已打开简历内删除/排序/添加类按钮的 `title` 与 `aria-label` 与工具栏语言一致
- [ ] 切换不改变用户 `contenteditable` 正文与章节标题（除非属于种子 chrome 的按钮文本，按 spec 允许更新 chrome 字符串）
- [ ] 切换语言后新添加的 experience / skill / education 等块使用当前语言的 chrome 文案
- [ ] `refreshEditorChromeInDom` 为单一入口，由 04 的语言切换调用
- [ ] 预览/打印/PDF 仍剥离 **Editor chrome**，行为与改前一致（仅 chrome 文案来源变化）