# 02: 简洁单栏默认 seed 与构建产物

**What to build:** 新增中英文 **classic** seed HTML（单栏信息架构，区块类名与双栏可复用处对齐 rebind 约定），扩展 `build-default-resume` 产出 `default-resume.classic.json` 与 `default-resume.classic.zh-CN.json`；快照内含 `layoutId: "classic"`。双栏 seed 与现有 public 双栏 JSON **不修改内容语义**。

**Blocked by:** 01 — Resume snapshot 的 layoutId 契约

**Status:** ready-for-agent

- [ ] 参考 OpenDesign `tpl-classic` 的区块顺序与层级（姓名、联系方式、分隔、各 section）
- [ ] 含与双栏产品相同能力所需的 DOM 挂钩（照片、联系行、经历列表等）
- [ ] `npm run build:default-resume` 生成 classic 资产