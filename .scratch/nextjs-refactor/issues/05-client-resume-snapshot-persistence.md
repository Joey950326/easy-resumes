# 05: Resume snapshot 客户端持久化

**What to build:** 用户可将当前编辑状态保存到浏览器 localStorage，并下载 Resume snapshot JSON；通过文件选择加载 JSON（不上传服务器）；重置模板从静态 Default resume 拉取并恢复编辑区；可选在首次访问时提示是否恢复 localStorage 中的旧数据。全程符合 ADR-0002。

**Blocked by:** 04 — 侧栏个人信息、Contact link row 与头像

**Status:** ready-for-agent

- [ ] 保存：写入 localStorage 并触发 JSON 文件下载
- [ ] 加载：仅本地文件选择，解析后恢复 Resume document 与头像
- [ ] 重置：确认后加载 Default resume，清除或覆盖 localStorage 中草稿策略与产品约定一致
- [ ] 无任何将用户 snapshot POST 到服务器的路径
- [ ] 加载后所有编辑控件（经历、技能、链接等）重新绑定正常