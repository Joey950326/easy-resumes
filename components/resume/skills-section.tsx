"use client";

import { useState } from "react";

import { DescBlockList, type DescLine } from "@/components/resume/desc-block-list";
import { DeleteJobHint } from "@/components/resume/delete-job-hint";
import { ResumeAddButton } from "@/components/resume/resume-add-button";
import { Editable } from "@/components/resume/editable";
import { nextResumeEditorId } from "@/lib/resume/editor-id";
import { appAlert } from "@/lib/ui/app-messages";

export type SkillGroupItem = {
  id: string;
  major: string;
  lines: DescLine[];
};

const INITIAL_SKILL_GROUPS: SkillGroupItem[] = [
  {
    id: "skill-seed-1",
    major: "前端技术",
    lines: [
      { id: "sk1-l1", text: "Vue3 及周边：Vite、Vue-Router、Pinia、Element-Plus" },
      { id: "sk1-l2", text: "React 及周边：Redux、React-Router、Mobx" },
    ],
  },
  {
    id: "skill-seed-2",
    major: "后端与工程",
    lines: [
      { id: "sk2-l1", text: "Node.js、Express、Nest.js、Egg.js" },
      { id: "sk2-l2", text: "数据库：PostgreSQL、MongoDB、Redis" },
      { id: "sk2-l3", text: "其他：Docker、Git、CI/CD、RESTful API" },
    ],
  },
];

function createBlankSkillGroup(): SkillGroupItem {
  return {
    id: nextResumeEditorId("skill"),
    major: "专业名称",
    lines: [{ id: nextResumeEditorId("desc"), text: "技能描述" }],
  };
}

export function SkillsSection() {
  const [groups, setGroups] = useState<SkillGroupItem[]>(INITIAL_SKILL_GROUPS);

  function addGroup() {
    setGroups((prev) => [...prev, createBlankSkillGroup()]);
  }

  function removeGroup(id: string) {
    if (groups.length <= 1) {
      void appAlert("至少保留一个专业模块");
      return;
    }
    setGroups((prev) => prev.filter((group) => group.id !== id));
  }

  function updateGroupLines(groupId: string, lines: DescLine[]) {
    setGroups((prev) => prev.map((group) => (group.id === groupId ? { ...group, lines } : group)));
  }

  return (
    <>
      <div className="section-title">专业技能</div>
      <div id="skills">
        <div id="skill-groups">
          {groups.map((group) => (
            <div key={group.id} className="skill-group">
              <div className="skill-group-header">
                <Editable className="skill-major">{group.major}</Editable>
                <DeleteJobHint
                  target="delete-skill-group-hint"
                  title="删除此专业"
                  aria-label="删除此专业"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    ev.preventDefault();
                    removeGroup(group.id);
                  }}
                />
              </div>
              <DescBlockList
                lines={group.lines}
                defaultLineText="技能描述"
                minOneAlert="至少保留一条项目描述"
                renderText={(line) => (
                  <Editable as="span" className="job-desc-text" key={line.id}>
                    {line.text}
                  </Editable>
                )}
                onChange={(lines) => updateGroupLines(group.id, lines)}
              />
            </div>
          ))}
        </div>
      </div>
      <ResumeAddButton surface="main" onClick={addGroup}>
        + 添加专业
      </ResumeAddButton>
    </>
  );
}