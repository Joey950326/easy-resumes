# 01: UI locale 模块与测试脚手架

**What to build:** 引入可独立验证的 **UI locale** 客户端边界：读写 `uiLocale`（`en` | `zh-CN`，缺省 `en`）、对老用户的一次性迁移（存在 `resumeData` 且无 `uiLocale` 时写入 `zh-CN`）、以及 `getDefaultResumePath(uiLocale)` 映射到 `/default-resume.json` 或 `/default-resume.zh-CN.json`。同时为仓库建立首批单元测试（Vitest + jsdom 或等价方案），仅覆盖该模块的可观察行为，符合 spec 中的 Testing Decisions。

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `uiLocale` 仅接受 `en` 与 `zh-CN`；新用户有效默认为 `en`
- [ ] 迁移：`resumeData` 存在且从未存过 `uiLocale` 时一次性设为 `zh-CN`；已有 `uiLocale` 时不覆盖
- [ ] `getDefaultResumePath('en')` → `/default-resume.json`；`getDefaultResumePath('zh-CN')` → `/default-resume.zh-CN.json`
- [ ] 测试在 CI/本地 `npm test`（或新增 script）可运行且失败时红灯，不依赖浏览器手点
- [ ] 实现不改动编辑器 UI（本票只交付模块 + 测试）