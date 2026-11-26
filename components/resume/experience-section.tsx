"use client";

import { useState } from "react";

import { DescBlockList, type DescLine } from "@/components/resume/desc-block-list";
import { DeleteJobHint } from "@/components/resume/delete-job-hint";
import { DeleteRowHint } from "@/components/resume/delete-row-hint";
import { ResumeAddButton } from "@/components/resume/resume-add-button";
import { Editable } from "@/components/resume/editable";
import { nextResumeEditorId } from "@/lib/resume/editor-id";
import { appAlert } from "@/lib/ui/app-messages";

export type ExperienceJob = {
  id: string;
  date: string;
  title: string;
  company: string;
  project: string;
  projectIntro: string;
  descriptions: DescLine[];
};

const INITIAL_JOBS: ExperienceJob[] = [
  {
    id: "job-seed-1",
    date: "2022/06 - 至今",
    title: "高级全栈开发工程师",
    company: "公司名称 - 城市",
    project: "项目名称",
    projectIntro: "简要介绍项目背景、规模与个人在其中的角色。",
    descriptions: [
      { id: "job1-d1", text: "负责需求分析、技术架构设计。" },
      { id: "job1-d2", text: "使用 Vue3 + TypeScript 进行前端开发。" },
      { id: "job1-d3", text: "使用 Node.js / Nest.js 开发后端微服务与 API。" },
      { id: "job1-d4", text: "数据库：PostgreSQL / Redis，完成 Docker 部署与 CI/CD。" },
    ],
  },
  {
    id: "job-seed-2",
    date: "2018/01 - 2019/12",
    title: "全栈开发工程师",
    company: "公司名称 - 城市",
    project: "项目名称",
    projectIntro: "项目简介",
    descriptions: [
      { id: "job2-d1", text: "使用 Vue3 进行前端开发，二次封装组件库。" },
      { id: "job2-d2", text: "后端使用 Nest.js + MongoDB + Redis。" },
      { id: "job2-d3", text: "实现复杂权限系统。" },
    ],
  },
];

function createBlankJob(): ExperienceJob {
  return {
    id: nextResumeEditorId("job"),
    date: "开始时间 - 结束时间",
    title: "职位名称",
    company: "公司名称 - 城市",
    project: "项目名称",
    projectIntro: "项目简介",
    descriptions: [
      { id: nextResumeEditorId("desc"), text: "工作内容描述 1" },
      { id: nextResumeEditorId("desc"), text: "工作内容描述 2" },
    ],
  };
}

export function ExperienceSection() {
  const [jobs, setJobs] = useState<ExperienceJob[]>(INITIAL_JOBS);

  function addJob() {
    setJobs((prev) => [...prev, createBlankJob()]);
  }

  function removeJob(id: string) {
    if (jobs.length <= 1) {
      void appAlert("至少保留一条工作经历");
      return;
    }
    setJobs((prev) => prev.filter((job) => job.id !== id));
  }

  function updateJobDescriptions(jobId: string, descriptions: DescLine[]) {
    setJobs((prev) => prev.map((job) => (job.id === jobId ? { ...job, descriptions } : job)));
  }

  return (
    <>
      <div className="section-title">工作经历</div>
      <div id="experience-list">
        {jobs.map((job) => (
          <div key={job.id} className="job-item">
            <DeleteJobHint
              title="删除此工作经历"
              aria-label="删除此工作经历"
              onClick={(ev) => {
                ev.stopPropagation();
                ev.preventDefault();
                removeJob(job.id);
              }}
            />
            <div className="job-date-row">
              <Editable className="job-date">{job.date}</Editable>
              <DeleteRowHint
                className="delete-job-date-hint delete-row-hint row-action-hint"
                title="删除时间行"
                aria-label="删除时间行"
                onClick={(ev) => {
                  ev.stopPropagation();
                  ev.preventDefault();
                  ev.currentTarget.closest(".job-date-row")?.remove();
                }}
              />
            </div>
            <div className="job-header">
              <Editable as="span" className="job-title">
                {job.title}
              </Editable>
              <Editable as="span" className="job-company">
                {job.company}
              </Editable>
              <DeleteRowHint
                className="delete-job-header-hint delete-row-hint row-action-hint"
                title="删除职位与公司行"
                aria-label="删除职位与公司行"
                onClick={(ev) => {
                  ev.stopPropagation();
                  ev.preventDefault();
                  const header = ev.currentTarget.closest(".job-header");
                  header?.remove();
                }}
              />
            </div>
            <Editable className="project-name">{job.project}</Editable>
            <Editable className="project-intro">{job.projectIntro}</Editable>
            <DescBlockList
              lines={job.descriptions}
              defaultLineText="工作内容描述"
              minOneAlert="至少保留一条项目描述"
              renderText={(line) => (
                <Editable as="span" className="job-desc-text" key={line.id}>
                  {line.text}
                </Editable>
              )}
              onChange={(descriptions) => updateJobDescriptions(job.id, descriptions)}
            />
          </div>
        ))}
      </div>
      <ResumeAddButton surface="main" onClick={addJob}>
        + 添加工作经历
      </ResumeAddButton>
    </>
  );
}