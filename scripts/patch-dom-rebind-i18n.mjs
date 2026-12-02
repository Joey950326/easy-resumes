import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const p = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "lib", "resume", "dom-rebind.ts");
let s = fs.readFileSync(p, "utf8");

const reps = [
  [/void appAlert\(sizeError, \{ title: "头像过大" \}\)/g, 'void appAlert(sizeError, { title: tApp("messages.photoTooLargeTitle") })'],
  [/del\.title = "删除头像";\s*del\.setAttribute\("aria-label", "删除头像"\);/g, 'setChromeLabel(del, "dom.deletePhoto");'],
  [/del\.title = "删除此工作经历";\s*del\.setAttribute\("aria-label", "删除此工作经历"\);/g, 'setChromeLabel(del, "dom.deleteJob");'],
  [/del\.title = "删除时间行";\s*del\.setAttribute\("aria-label", "删除时间行"\);/g, 'setChromeLabel(del, "dom.deleteJobDate");'],
  [/del\.title = "删除职位与公司行";\s*del\.setAttribute\("aria-label", "删除职位与公司行"\);/g, 'setChromeLabel(del, "dom.deleteJobHeader");'],
  [/del\.title = "删除此行描述";\s*del\.setAttribute\("aria-label", "删除此行描述"\);/g, 'setChromeLabel(del, "dom.deleteDesc");'],
  [/del\.title = "删除此专业";\s*del\.setAttribute\("aria-label", "删除此专业"\);/g, 'setChromeLabel(del, "dom.deleteSkillGroup");'],
  [/del\.title = "删除此教育经历";\s*del\.setAttribute\("aria-label", "删除此教育经历"\);/g, 'setChromeLabel(del, "dom.deleteEducation");'],
  [/del\.title = "删除该行";\s*del\.setAttribute\("aria-label", "删除该行"\);/g, 'setChromeLabel(del, "dom.deleteRow");'],
  [/void appAlert\("至少保留一条工作经历"\)/g, 'void appAlert(tApp("dom.keepOneJob"))'],
  [/void appAlert\("至少保留一条项目描述"\)/g, 'void appAlert(tApp("dom.keepOneDesc"))'],
  [/void appAlert\("至少保留一个专业模块"\)/g, 'void appAlert(tApp("dom.keepOneSkill"))'],
  [/void appAlert\("至少保留一条教育经历"\)/g, 'void appAlert(tApp("dom.keepOneEducation"))'],
  [/span\.textContent = text \|\| "工作内容描述"/g, 'span.textContent = text || domPh("dom.jobDescPlaceholder")'],
  [/intro\.textContent = "项目简介"/g, 'intro.textContent = domPh("dom.projectIntroPlaceholder")'],
  [/addBtn\.textContent = "\+ 增加"/g, 'addBtn.textContent = domPh("dom.addMore")'],
  [/addJobDescRow\(ul, "工作内容描述"\)/g, 'addJobDescRow(ul, domPh("dom.jobDescPlaceholder"))'],
  [/addJobDescRow\(ul, "技能描述"\)/g, 'addJobDescRow(ul, domPh("dom.skillDescPlaceholder"))'],
  [/major\.textContent = "专业名称"/g, 'major.textContent = domPh("dom.skillMajorPlaceholder")'],
  [/title\.textContent = "学历"/g, 'title.textContent = domPh("dom.educationTitlePlaceholder")'],
  [/addBtn\.textContent = "\+ 增加教育经历"/g, 'addBtn.textContent = domPh("dom.addEducation")'],
  [/if \(!addBtn\.textContent\?\.trim\(\)\) addBtn\.textContent = "\+ 增加教育经历"/g, 'if (!addBtn.textContent?.trim()) addBtn.textContent = domPh("dom.addEducation")'],
  [/if \(!tag\.textContent\?\.trim\(\)\) tag\.textContent = "在职"/g, 'if (!tag.textContent?.trim()) tag.textContent = domPh("dom.employmentDefault")'],
  [/body\.textContent = text \|\| "在职"/g, 'body.textContent = text || domPh("dom.employmentDefault")'],
  [/link\.title = "编辑链接地址，Enter 确认，Esc 取消"/g, 'link.title = domPh("dom.editLinkTitle")'],
  [/hint\.title = "在原字段编辑网址"/g, 'hint.title = domPh("dom.editFieldHint")'],
  [/title="删除此工作经历" aria-label="删除此工作经历"/g, 'title="${domPh("dom.deleteJob")}" aria-label="${domPh("dom.deleteJob")}"'],
  [/title="删除时间行" aria-label="删除时间行"/g, 'title="${domPh("dom.deleteJobDate")}" aria-label="${domPh("dom.deleteJobDate")}"'],
  [/title="删除职位与公司行" aria-label="删除职位与公司行"/g, 'title="${domPh("dom.deleteJobHeader")}" aria-label="${domPh("dom.deleteJobHeader")}"'],
  [/title="删除此教育经历" aria-label="删除此教育经历"/g, 'title="${domPh("dom.deleteEducation")}" aria-label="${domPh("dom.deleteEducation")}"'],
  [/title="删除此专业" aria-label="删除此专业"/g, 'title="${domPh("dom.deleteSkillGroup")}" aria-label="${domPh("dom.deleteSkillGroup")}"'],
];

for (const [re, rep] of reps) s = s.replace(re, rep);
fs.writeFileSync(p, s);
console.log("patched dom-rebind");