"use client";

import type { HTMLAttributes, ReactNode } from "react";

import "./resume-document.css";

type EditableProps = HTMLAttributes<HTMLElement> & {
  as?: keyof HTMLElementTagNameMap;
  children: ReactNode;
};

function Editable({
  as: Tag = "div",
  children,
  suppressContentEditableWarning = true,
  ...props
}: EditableProps) {
  return (
    <Tag contentEditable suppressContentEditableWarning={suppressContentEditableWarning} {...props}>
      {children}
    </Tag>
  );
}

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

          <div className="section-title">工作经历</div>
          <div id="experience-list">
            <div className="job-item">
              <Editable className="job-date">2022/06 - 至今</Editable>
              <div className="job-header">
                <Editable as="span" className="job-title">
                  高级全栈开发工程师
                </Editable>
                <Editable as="span" className="job-company">
                  公司名称 - 城市
                </Editable>
              </div>
              <Editable className="project-name">项目名称 - 简要描述</Editable>
              <ul className="job-desc-list">
                <li className="job-desc-row">
                  <Editable as="span" className="job-desc-text">
                    负责需求分析、技术架构设计。
                  </Editable>
                </li>
                <li className="job-desc-row">
                  <Editable as="span" className="job-desc-text">
                    使用 Vue3 + TypeScript 进行前端开发。
                  </Editable>
                </li>
                <li className="job-desc-row">
                  <Editable as="span" className="job-desc-text">
                    使用 Node.js / Nest.js 开发后端微服务与 API。
                  </Editable>
                </li>
                <li className="job-desc-row">
                  <Editable as="span" className="job-desc-text">
                    数据库：PostgreSQL / Redis，完成 Docker 部署与 CI/CD。
                  </Editable>
                </li>
              </ul>
            </div>

            <div className="job-item">
              <Editable className="job-date">2018/01 - 2019/12</Editable>
              <div className="job-header">
                <Editable as="span" className="job-title">
                  全栈开发工程师
                </Editable>
                <Editable as="span" className="job-company">
                  公司名称 - 城市
                </Editable>
              </div>
              <Editable className="project-name">项目名称</Editable>
              <ul className="job-desc-list">
                <li className="job-desc-row">
                  <Editable as="span" className="job-desc-text">
                    使用 Vue3 进行前端开发，二次封装组件库。
                  </Editable>
                </li>
                <li className="job-desc-row">
                  <Editable as="span" className="job-desc-text">
                    后端使用 Nest.js + MongoDB + Redis。
                  </Editable>
                </li>
                <li className="job-desc-row">
                  <Editable as="span" className="job-desc-text">
                    实现复杂权限系统。
                  </Editable>
                </li>
              </ul>
            </div>
          </div>

          <div className="section-title">专业技能</div>
          <div id="skills">
            <div id="skill-groups">
              <div className="skill-group">
                <Editable className="skill-major">前端技术</Editable>
                <ul className="job-desc-list">
                  <li className="job-desc-row">
                    <Editable as="span" className="job-desc-text">
                      Vue3 及周边：Vite、Vue-Router、Pinia、Element-Plus
                    </Editable>
                  </li>
                  <li className="job-desc-row">
                    <Editable as="span" className="job-desc-text">
                      React 及周边：Redux、React-Router、Mobx
                    </Editable>
                  </li>
                </ul>
              </div>

              <div className="skill-group">
                <Editable className="skill-major">后端与工程</Editable>
                <ul className="job-desc-list">
                  <li className="job-desc-row">
                    <Editable as="span" className="job-desc-text">
                      Node.js、Express、Nest.js、Egg.js
                    </Editable>
                  </li>
                  <li className="job-desc-row">
                    <Editable as="span" className="job-desc-text">
                      数据库：PostgreSQL、MongoDB、Redis
                    </Editable>
                  </li>
                  <li className="job-desc-row">
                    <Editable as="span" className="job-desc-text">
                      其他：Docker、Git、CI/CD、RESTful API
                    </Editable>
                  </li>
                </ul>
              </div>
            </div>
          </div>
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