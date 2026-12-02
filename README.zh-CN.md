<div align="center">

# Easy Resumes

[English](README.md) · **简体中文**

[简介](#简介) • [功能](#功能) • [截图](#截图) • [开始使用](#开始使用) • [编辑器](#编辑器) • [隐私](#数据存在哪里) • [构建](#构建)

![Node.js 20+](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Static export](https://img.shields.io/badge/Deploy-static%20export-646CFF?style=flat-square)

![双栏编辑器：工具栏与原地编辑](docs/readme/zh-CN/editor-dual-column.png)

</div>

---

### 目录

- [简介](#简介)
- [功能](#功能)
- [截图](#截图)
- [开始使用](#开始使用)
- [编辑器](#编辑器)
- [数据存在哪里](#数据存在哪里)
- [构建](#构建)
- [目录说明](#目录说明)
- [领域用语](#领域用语)

---

# 简介

> 很多简历工具默认上云；隐私条款往往也很长。  
> Easy Resumes 把文档留在**你的**机器上：在浏览器里编辑、预览、打印或导出 PDF——无需账号，也没有上传队列。

**Easy Resumes** 是基于 [Next.js](https://nextjs.org/) 的本地优先简历编辑器，构建为静态站点。首页用模板卡片展示版式；真实编辑器打开所见即所得的**简历文档**，工具栏等**编辑器外壳**不会出现在导出结果里。

我们在设计上优先考虑：

- **你的简历，你的设备。** 快照存在 `localStorage` 和你选择的文件中，不会为了存储发到服务器。
- **所见即所出。** 预览、浏览器打印与 PDF 导出在去掉外壳后使用同一份 DOM。
- **界面可中/英，正文随你写。** **UI 语言**在 **EN** / **中文**间切换；简历里的文字始终由你掌控。
- **版式与产品一致。** 双栏（`two`）与经典单栏各有按语言区分的默认快照。

代码与 Issue 中的术语见 [GLOSSARY.md](GLOSSARY.md)。

# 功能

- **模板首页** — 预览经典单栏、双栏与展示向卡片，从卡片进入编辑器。
- **双栏简历** — 主栏加深色侧栏（联系方式与技能）。
- **经典单栏** — 层级与分隔线，适合一页纸投递。
- **原地编辑** — 自我介绍、工作经历、专业技能、教育与侧栏链接行。
- **头像上传** — 写入快照（Data URL），不上传服务器。
- **预览** — 去掉编辑控件后的同一份文档。
- **导出 PDF** — 工具栏触发，客户端渲染。
- **打印 / 另存为 PDF** — 浏览器打印对话框。
- **PDF 内链接可点** — 侧栏邮箱、网站、GitHub 等在导出后仍可点击。
- **保存 / 加载 / 重置** — JSON 快照到本地与 `localStorage`；从文件加载；按当前 UI 语言重置为内置**默认简历**。

# 截图

<div align="center">

| 首页 — 选择模板 | 双栏编辑器 |
| --- | --- |
| ![首页模板卡片](docs/readme/zh-CN/home.png) | ![双栏编辑器](docs/readme/zh-CN/editor-dual-column.png) |

*截图：中文界面（`uiLocale=zh-CN`）、1440×900 视口，使用应用真实 CSS。在 `npm run dev` 运行时可先 `node scripts/verify-readme-screenshot-styles.mjs` 再 `node scripts/capture-readme-screenshots.mjs`（会同时生成 `docs/readme/` 与 `docs/readme/zh-CN/`）。*

</div>

编辑器中的经典单栏版式：

![经典单栏编辑器](docs/readme/zh-CN/editor-classic.png)

# 开始使用

**环境：** [Node.js](https://nodejs.org/) 20 及以上。

```bash
git clone <你的仓库地址> easy-resumes
cd easy-resumes
npm install
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。编辑器在 [/editor](http://localhost:3000/editor)；首页卡片会带上 `skin` 参数（如 `?skin=two`、`?skin=classic`）。

运行测试：

```bash
npm test
```

# 编辑器

| 操作 | 作用 |
| --- | --- |
| 原地改字 | 点简历里的字段直接输入 |
| 预览 | 打开去掉编辑控件后的同一份文档 |
| 导出 PDF | 按预览结果下载 PDF |
| 打印 / 另存为 PDF | 使用浏览器打印对话框 |
| 保存 | 写入 `localStorage`，并下载 `resume.json` |
| 加载 | 只读取你选择的 JSON 文件，不会上传 |
| 重置模板 | 按当前 UI 语言替换为内置默认快照 |

工作经历、技能行、教育经历和侧栏链接可以在文档上增减。这些控件不会出现在预览、打印和 PDF 里。

# 数据存在哪里

简历内容**不会**在服务器上存储。

| 方式 | 行为 |
| --- | --- |
| **保存** | 写入 `localStorage` 的 `resumeData`，并下载 JSON |
| **加载** | 仅使用文件选择框 |
| **重置** | 拉取静态资源 `default-resume.json`（EN）或 `default-resume.zh-CN.json`（中文） |
| **UI 语言** | 客户端键 `uiLocale` |

不要把个人的 `resume.json` 提交进仓库。

# 构建

应用按**静态站点**导出（`next.config.ts` 中的 `output: 'export'`）。

```bash
npm run build
```

将 `out/` 目录部署到任意静态托管即可，编辑器不需要 Node 服务。

修改种子 HTML 后重新生成内置模板：

```bash
npm run build:default-resume
```

# 目录说明

| 路径 | 用途 |
| --- | --- |
| `/` | 首页与模板卡片 |
| `/editor` | 编辑、预览、打印和 PDF 导出 |
| `lib/resume/` | 快照、DOM 重绑与 PDF 导出 |
| `lib/i18n/` | UI 语言与默认简历路径 |
| `docs/readme/zh-CN/` | 中文版 README 截图 |
| `GLOSSARY.md` | 领域用语 |

# 领域用语

Issue 与代码中的简称：**Resume document**、**Editor chrome**、**Resume snapshot**、**UI locale**、**Default resume**、**Resume layout**。完整定义见 [GLOSSARY.md](GLOSSARY.md)。

---

<div align="center">

**更新 README 截图**（维护者可选）：

```bash
npx playwright install chromium
npm run dev
# 另开终端:
npx --yes -p playwright@1.49.1 node scripts/verify-readme-screenshot-styles.mjs http://localhost:3000
npx --yes -p playwright@1.49.1 node scripts/capture-readme-screenshots.mjs http://localhost:3000
```

</div>