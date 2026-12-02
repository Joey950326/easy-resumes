import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "lib", "resume", "default-resume-seed.zh-CN.html");
const out = path.join(root, "lib", "resume", "default-resume-seed.en.html");

let html = fs.readFileSync(src, "utf8");

const pairs = [
  ["点击<br>上传<br>照片", "Click<br>to upload<br>photo"],
  ["您的姓名", "Your name"],
  ["全栈开发工程师", "Full-stack engineer"],
  ["自我介绍", "Summary"],
  [
    "3年前端/全栈开发经验，熟悉 React、Node.js 技术栈。具备良好的组件化开发与性能优化能力，能够独立完成从需求到上线的完整流程。持续学习 Shopify 开发与高并发 SaaS 架构相关技术。",
    "3+ years of full-stack experience with React and Node.js. Strong component design and performance skills; can own features from requirements through release. Exploring Shopify and high-concurrency SaaS patterns.",
  ],
  ["工作经历", "Work experience"],
  ["拖动调整工作经历顺序", "Drag to reorder work experience"],
  ["删除此工作经历", "Delete this job"],
  ["删除时间行", "Delete date row"],
  ["删除职位与公司行", "Delete title and company row"],
  ["删除此行描述", "Delete this bullet"],
  ["2022/06 - 至今", "2022/06 - Present"],
  ["高级全栈开发工程师", "Senior full-stack engineer"],
  ["公司名称 - 城市", "Company — City"],
  ["项目名称", "Project name"],
  ["简要介绍项目背景、规模与个人在其中的角色。", "Briefly describe the project and your role."],
  ["负责需求分析、技术架构设计。", "Led requirements analysis and architecture."],
  ["使用 Vue3 + TypeScript 进行前端开发。", "Built the frontend with Vue 3 and TypeScript."],
  ["使用 Node.js / Nest.js 开发后端微服务与 API。", "Built backend services and APIs with Node.js / NestJS."],
  ["+ 增加", "+ Add"],
  ["+ 添加工作经历", "+ Add work experience"],
  ["专业技能", "Skills"],
  ["拖动调整专业模块顺序", "Drag to reorder skill group"],
  ["删除此专业", "Delete this skill group"],
  ["前端技术", "Frontend"],
  ["Vue3 及周边：Vite、Vue-Router、Pinia、Element-Plus", "Vue 3 ecosystem: Vite, Vue Router, Pinia, Element Plus"],
  ["React 及周边：Redux、React-Router、Mobx", "React ecosystem: Redux, React Router, MobX"],
  ["后端技术", "Backend"],
  ["Node.js、Nest.js、Express", "Node.js, NestJS, Express"],
  ["数据库", "Databases"],
  ["MySQL、MongoDB、Redis", "MySQL, MongoDB, Redis"],
  ["+ 添加专业", "+ Add skill group"],
  ["个人信息", "Profile"],
  ["删除头像", "Delete photo"],
  ["教育经历", "Education"],
  ["拖动调整教育经历顺序", "Drag to reorder education"],
  ["删除此教育经历", "Delete this education entry"],
  ["本科", "Bachelor's degree"],
  ["某某大学  计算机科学与技术", "University — Computer Science"],
  ["2015/09 - 2019/06", "2015/09 - 2019/06"],
  ["+ 增加教育经历", "+ Add education"],
  ["在职", "Employed"],
  ["个人网站", "Personal website"],
  ["项目简介", "Project summary"],
  ["2018/01 - 2019/12", "2018/01 - 2019/12"],
  ["全栈开发工程师", "Full-stack engineer"],
  ["使用 Vue3 进行前端开发，二次封装组件库。", "Frontend development with Vue 3 and a shared component library."],
  ["后端使用 Nest.js + MongoDB + Redis。", "Backend with NestJS, MongoDB, and Redis."],
  ["实现复杂权限系统。", "Implemented a role-based permission system."],
  ["工作内容描述", "Work description"],
  ["开始时间 - 结束时间", "Start – End"],
  ["职位名称", "Job title"],
  ["工作内容描述 1", "Work description 1"],
  ["工作内容描述 2", "Work description 2"],
  ["专业名称", "Skill area"],
  ["技能描述", "Skill description"],
  ["学历", "Degree"],
  ["学校名称  专业", "School — Major"],
  ["开始年月 - 结束年月", "Start – End"],
  ["手机", "Phone"],
  ["邮箱", "Email"],
  ["上海", "SHANGHAI"],
  ["学士", "Bachelor's"],
  ["大学名称  计算机科学与技术", "University Name — Computer Science"],
  ["后端与工程", "Backend & Engineering"],
  ["其他：Docker、Git、CI/CD、RESTful API", "Other: Docker, Git, CI/CD, RESTful API"],
];

for (const [from, to] of pairs) {
  html = html.split(from).join(to);
}

fs.writeFileSync(out, html, "utf8");
console.log(`Wrote ${out}`);