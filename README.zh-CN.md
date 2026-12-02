# Easy Resumes

[English](README.md) | **简体中文**

在浏览器里编辑双栏简历，预览，并导出 PDF。数据只留在本机。

## 目录

- [功能](#功能)
- [开始使用](#开始使用)
- [编辑器](#编辑器)
- [数据存在哪里](#数据存在哪里)
- [构建](#构建)
- [目录说明](#目录说明)

## 功能

- 双栏简历：主栏加深色侧栏
- 自我介绍、工作经历、专业技能、教育经历、联系方式均可原地编辑
- 上传头像（写在快照里，不上传服务器）
- 预览与导出使用同一份文档
- 工具栏 **导出 PDF**，以及浏览器 **打印 / 另存为 PDF**
- 导出的 PDF 里，侧栏邮箱和链接可以点击
- 把 JSON 快照存到本地文件和 `localStorage`；从文件加载；重置为内置模板

## 开始使用

需要 Node.js 20 及以上。

```bash
npm install
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。编辑器在 [/editor](http://localhost:3000/editor)。

## 编辑器

| 操作 | 作用 |
| --- | --- |
| 原地改字 | 点简历里的字段直接输入 |
| 预览 | 打开去掉编辑控件后的同一份文档 |
| 导出 PDF | 按预览结果下载 PDF |
| 打印 / 另存为 PDF | 使用浏览器打印对话框 |
| 保存 | 写入 `localStorage`，并下载 `resume.json` |
| 加载 | 只读取你选择的 JSON 文件，不会上传 |
| 重置模板 | 用 `default-resume.json` 替换当前文档 |

工作经历、技能行、教育经历和侧栏链接可以在文档上增减。这些控件不会出现在预览、打印和 PDF 里。

## 数据存在哪里

简历内容不会为了存储而发到服务器。

- **保存** 把快照写入 `localStorage` 的 `resumeData`，并下载 JSON 文件
- **加载** 只用文件选择框
- **重置** 读取静态资源 `/default-resume.json`

不要把个人的 `resume.json` 提交进仓库。

## 构建

应用按静态站点导出（`next.config.ts` 里的 `output: 'export'`）。

```bash
npm run build
```

把 `out/` 目录放到任意静态托管即可，编辑器不需要 Node 服务器。

改完 `lib/resume/default-resume-seed.html` 后，重新生成内置模板：

```bash
npm run build:default-resume
```

## 目录说明

| 路径 | 用途 |
| --- | --- |
| `/` | 首页 |
| `/editor` | 编辑、预览、打印和导出 PDF |
| `lib/resume/` | 快照、DOM 重绑和 PDF 导出 |
| `GLOSSARY.md` | 领域用语 |
