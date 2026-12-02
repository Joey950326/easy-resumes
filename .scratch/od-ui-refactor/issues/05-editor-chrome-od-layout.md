# 05: 编辑器 OpenDesign chrome

**What to build:** 访问 `/editor` 时，**Editor chrome** 对齐 OD `#view-editor`：暖色舞台、顶栏（返回首页、当前 **Template card** 名称来自 `skin`、工具按钮组、语言 pill）、简历纸**外框**样式；可选「点选编辑」提示条且文案诚实（真实可编辑，非「设计示意」）。**Resume document** 挂载、快照、内联编辑、增删条目逻辑不变。

**Blocked by:** 01 — Doodle 设计 token；02 — 营销壳共享组件；03 — Template card 与 skin 查询参数

**Status:** ready-for-agent

- [ ] 顶栏保留全部现有工具能力（导出、预览、保存、加载、重置等），仅调整布局与视觉
- [ ] 无 premium banner、简历锁定遮罩、导出锁图标
- [ ] `resume-editor-chrome` 仍在打印/PDF 路径中被排除（与导出 CSS 一致）
- [ ] 从带 `?skin=` 的入口进入时顶栏模板名正确