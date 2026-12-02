# 03: 简洁单栏样式与导出 CSS

**What to build:** 新增 **classic** 专用 `resume-document-classic.css`（作用域 `#resume[data-layout="classic"]`），视觉对齐 OD 简洁单栏；扩展 `build-resume-export-css` 使 PDF/打印在 classic 下使用正确版式。**不修改**现有双栏 `resume-document.css` 规则的选择器与布局效果。

**Blocked by:** 02 — 简洁单栏默认 seed 与构建产物

**Status:** ready-for-agent

- [ ] 编辑器内 classic 单栏版式可辨认（非 68/32 栅格）
- [ ] 导出克隆 classic 文档时不带 **Editor chrome**
- [ ] 双栏页面视觉与导出回归无明显变化