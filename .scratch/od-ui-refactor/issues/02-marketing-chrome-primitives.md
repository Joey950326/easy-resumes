# 02: 营销壳共享组件（品牌头、语言 pill）

**What to build:** 首页与编辑器顶栏复用同一套 **Editor chrome** 营销组件：品牌区（Easy Resume 标记与标题）与 **UI locale** 的 OD 式 pill 切换（底层仍走现有 `LocaleSwitcher` / `persistAndChangeLocale` 行为）。

**Blocked by:** 01 — Doodle 设计 token 与营销层基础样式

**Status:** ready-for-agent

- [ ] 语言 pill 在 pressed 态、圆角与边框视觉上对齐 OD `lang-switch`
- [ ] 切换 **UI locale** 行为与双语 spec 一致（不改变 `#resume` 正文）
- [ ] 组件可供首页与工具栏引用，无重复实现两套样式