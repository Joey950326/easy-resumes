"use client";

import { Editable } from "@/components/resume/editable";
import { ExperienceSection } from "@/components/resume/experience-section";
import { SkillsSection } from "@/components/resume/skills-section";

import "./resume-document.css";

function GitHubIcon() {
  return (
    <svg className="contact-icon" viewBox="0 0 16 16" width={16} height={16} focusable="false" aria-hidden>
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.13-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.54.82 1.25.82 2.13 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"
      />
    </svg>
  );
}

export function ResumeDocument() {
  return (
    <div id="resume-container">
      <div className="resume" id="resume">
        <div className="resume-sidebar-bg" aria-hidden="true" />

        <div className="main-content">
          <div className="header-row">
            <div className="photo-box">
              <div className="placeholder" id="photoPlaceholder">
                点击
                <br />
                上传
                <br />
                照片
              </div>
            </div>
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

        <div className="sidebar">
          <h3>个人信息</h3>
          <p className="sidebar-info-row" id="sidebar-location">
            <span className="sidebar-info-icon" aria-hidden="true">
              📍
            </span>
            <Editable as="span" className="sidebar-info-body">
              上海
            </Editable>
          </p>
          <p className="sidebar-info-row employment-status-row">
            <span className="sidebar-info-icon" aria-hidden="true">
              👤
            </span>
            <Editable
              as="span"
              className="sidebar-info-body"
              id="employmentStatusTag"
              spellCheck={false}
            >
              在职
            </Editable>
          </p>
          <p className="sidebar-info-row contact-row" data-no-delete="true">
            <span className="sidebar-info-icon" aria-hidden="true">
              ✉️
            </span>
            <span className="sidebar-info-body">
              <a
                href="mailto:your.email@gmail.com"
                className="contact-link"
                contentEditable
                suppressContentEditableWarning
                data-type="email"
                target="_blank"
                rel="noreferrer"
              >
                your.email@gmail.com
              </a>
            </span>
          </p>
          <p className="sidebar-info-row">
            <span className="sidebar-info-icon" aria-hidden="true">
              📞
            </span>
            <Editable as="span" className="sidebar-info-body">
              138****1234
            </Editable>
          </p>
          <div id="contact-link-rows">
            <p className="sidebar-info-row contact-row">
              <span className="sidebar-info-icon" aria-hidden="true">
                🌐
              </span>
              <span className="sidebar-info-body">
                <a
                  href="https://yourwebsite.com"
                  className="contact-link"
                  contentEditable
                  suppressContentEditableWarning
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  个人网站
                </a>
              </span>
            </p>
            <p className="sidebar-info-row contact-row">
              <span className="sidebar-info-icon" aria-hidden="true">
                <GitHubIcon />
              </span>
              <span className="sidebar-info-body">
                <a
                  href="https://github.com/yourname"
                  className="contact-link"
                  contentEditable
                  suppressContentEditableWarning
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              </span>
            </p>
            <p className="sidebar-info-row contact-row">
              <span className="sidebar-info-icon linkedin-mark" aria-hidden="true">
                in
              </span>
              <span className="sidebar-info-body">
                <a
                  href="https://linkedin.com/in/yourname"
                  className="contact-link"
                  contentEditable
                  suppressContentEditableWarning
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>
              </span>
            </p>
          </div>

          <h3 style={{ marginTop: 28 }}>教育经历</h3>
          <Editable as="p" className="edu-title">
            学士
          </Editable>
          <Editable as="p">大学名称 计算机科学与技术</Editable>
          <Editable as="p" style={{ color: "#ddd" }}>
            2006/09 - 2010/07
          </Editable>
        </div>
      </div>
    </div>
  );
}