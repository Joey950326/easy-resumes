# 03: 双 Default resume 与按 locale 冷启动

**What to build:** 维护中英两份种子 HTML，扩展 `build:default-resume` 产出 `public/default-resume.json`（英文）与 `public/default-resume.zh-CN.json`（中文，结构与中文现版一致）。英文种子为忠实翻译，含种子内嵌 **Editor chrome** 文案。编辑器在无有效 `resumeData` 草稿时，按当前 **UI locale** 拉取对应 **Default resume**（使用 01 的 path 解析），而非总是中文默认。`fetchDefaultResumeSnapshot`（及等价入口）按 locale 选 URL；英文保持 canonical `/default-resume.json` 与现有常量语义。

**Blocked by:** 01 — UI locale 模块与测试脚手架；02 — i18next 基础设施与壳层初始化

**Status:** ready-for-agent

- [ ] `npm run build:default-resume` 同时生成两份 public JSON，构建后文件存在且 `html` 语言内容分别对应 en / zh-CN 种子
- [ ] **UI locale** 为 `en`、无草稿时首次进入编辑器加载英文 **Default resume**
- [ ] **UI locale** 为 `zh-CN`、无草稿时加载中文 **Default resume**
- [ ] 从磁盘加载用户 JSON 仍只应用快照内容，不因 locale 改写正文（与 spec US 21 一致）
- [ ] **Resume snapshot** schema 仍为 `version` / `savedAt` / `html` / `photo`，无 `locale` 字段