# 07: 退役 legacy 与 Default resume 构建链

**What to build:** 在 Next 编辑器全链路验收通过后，移除 legacy 单页入口与 Python 开发服务器；提供 Node 脚本从种子模板生成静态 Default resume 资产；清理「仓库内会同步用户 resume.json」的误导性约定；开发说明统一为 npm 脚本启动与静态构建。符合 ADR-0001（Next 承担应用分发，非用户数据 API）。

**Blocked by:** 06 — 预览、打印与 PDF 导出

**Status:** ready-for-agent

- [ ] legacy 单页不再作为正式入口（删除或明确归档且文档不指向它）
- [ ] Python 静态服务脚本已移除，本地仅 Next 开发/构建
- [ ] Default resume 可由维护脚本再生成，且重置功能仍正常
- [ ] README 或等价说明描述路由、保存/加载与部署方式（静态导出）