"use client";

import { Editable } from "@/components/resume/editable";
import { ExperienceSection } from "@/components/resume/experience-section";
import { PhotoUpload } from "@/components/resume/photo-upload";
import { SidebarSection } from "@/components/resume/sidebar-section";
import { SkillsSection } from "@/components/resume/skills-section";

import "./resume-document.css";

export function ResumeDocument() {
  return (
    <div id="resume-container">
      <div className="resume" id="resume">
        <div className="resume-sidebar-bg" aria-hidden="true" />

        <div className="main-content">
          <div className="header-row">
            <PhotoUpload />
            <div className="name-title">
              <Editable className="name">您的姓名</Editable>
              <Editable className="title">全栈开发工程师</Editable>
            </div>
          </div>

          <div className="section-title">自我介绍</div>
          <Editable className="self-intro">
            3年前端/全栈开发经验，熟悉 React、Node.js 技术栈。具备良好的组件化开发与性能优化能力，能够独立完成从需求到上线的完整流程。持续学习
            Shopify 开发与高并发 SaaS 架构相关技术。
          </Editable>

          <ExperienceSection />
          <SkillsSection />
        </div>

        <SidebarSection />
      </div>
    </div>
  );
}