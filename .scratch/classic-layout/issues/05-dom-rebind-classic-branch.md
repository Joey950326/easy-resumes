# 05: dom-rebind 简洁单栏交互分支

**What to build:** 在 **classic** 布局下，经历、技能、教育、头像、联系方式等交互与双栏产品等价（增删、拖拽排序、内联编辑、i18n chrome 刷新）。通过 `layoutId` 分支实现；**双栏分支代码路径行为冻结**，仅允许为分支入口做不改行为的抽取。

**Blocked by:** 02 — 简洁单栏默认 seed 与构建产物；04 — 编辑器按 layout 启动与挂载

**Status:** ready-for-agent

- [ ] classic 下各主要区块可编辑且控件文案随 **UI locale** 更新
- [ ] 双栏 `/editor?skin=two` 交互 smoke 与改前一致
- [ ] 无编辑器内「切换版式」控件