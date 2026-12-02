# 01: Doodle 设计 token 与营销层基础样式

**What to build:** 应用在保留现有 shadcn 语义色的前提下，具备 OpenDesign 稿中的 doodle 视觉基础（暖色背景、强调橙、圆角与间距尺度）。首页与 **Editor chrome** 可引用同一套 CSS 变量或工具类，且暗色模式与现有 `globals.css` 不互相破坏。

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] OD 主色与背景（如 `#fff8d7`、`#ff6b00`）以变量形式挂在全局主题，与 shadcn `:root` 并存（expand，不删除旧 token）
- [ ] `body` 或营销壳可选用 doodle 背景，编辑器/首页切换后不破坏 **Resume document** 区域样式
- [ ] `npm run build` 与现有 `npm test` 通过