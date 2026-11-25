# 06: 预览、打印与 PDF 导出

**What to build:** 用户可打开预览（模态或等价）、浏览器打印/另存为 PDF、以及应用内 PDF 导出；导出视图中不含 Editor chrome（工具栏、删除钮、+ 增加等）。Resume document 内容完整；验收以功能对齐 legacy 为准（避免黑页、无故空白第二页、侧栏高度明显断裂）；像素级差异可记后续跟进。

**Blocked by:** 05 — Resume snapshot 客户端持久化

**Status:** ready-for-agent

- [ ] 预览仅显示 Resume document（无编辑控件）
- [ ] 打印前应用与 legacy 等价的打印侧栏/高度处理策略
- [ ] PDF 导出可得到可读文件，无明显全黑或空白页回归
- [ ] 工具栏使用 shadcn 的预览/打印/导出入口均可触发上述能力