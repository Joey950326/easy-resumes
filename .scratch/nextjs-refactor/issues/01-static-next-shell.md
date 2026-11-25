# 01: Static Next 应用与路由壳

**What to build:** 用户通过本地开发或静态构建访问落地页与编辑器入口：落地页提供简短介绍和进入编辑的入口；编辑器路由可打开（内容可为占位）。整站以静态导出方式构建，不向服务器上传或保存 Resume snapshot。现有 legacy 单页编辑器仍可独立使用，便于对照。

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `npm run build` 静态导出成功，无简历数据相关 API
- [ ] `/` 展示极简落地页，可导航至编辑器
- [ ] `/editor` 路由可访问（允许仅占位 UI）
- [ ] 与仓库既有 npm、Husky、commitlint 共存且 `prepare` 正常
- [ ] 行为符合 ADR-0002（服务端不处理用户 JSON）