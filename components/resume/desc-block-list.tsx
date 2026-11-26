"use client";

import type { ReactNode } from "react";

import { DeleteRowHint } from "@/components/resume/delete-row-hint";
import { ResumeAddButton } from "@/components/resume/resume-add-button";
import { nextResumeEditorId } from "@/lib/resume/editor-id";
import { appAlert } from "@/lib/ui/app-messages";

export type DescLine = {
  id: string;
  text: string;
};

type DescBlockListProps = {
  lines: DescLine[];
  defaultLineText: string;
  minOneAlert: string;
  renderText: (line: DescLine) => ReactNode;
  onChange: (lines: DescLine[]) => void;
};

export function DescBlockList({
  lines,
  defaultLineText,
  minOneAlert,
  renderText,
  onChange,
}: DescBlockListProps) {
  function addLine() {
    onChange([...lines, { id: nextResumeEditorId("desc"), text: defaultLineText }]);
  }

  function removeLine(id: string) {
    if (lines.length <= 1) {
      void appAlert(minOneAlert);
      return;
    }
    onChange(lines.filter((line) => line.id !== id));
  }

  return (
    <>
      <ul className="job-desc-list">
        {lines.map((line) => (
          <li key={line.id} className="job-desc-row">
            {renderText(line)}
            <DeleteRowHint
              className="delete-job-desc-hint delete-row-hint row-action-hint"
              title="删除此行描述"
              aria-label="删除此行描述"
              onClick={(ev) => {
                ev.stopPropagation();
                ev.preventDefault();
                removeLine(line.id);
              }}
            />
          </li>
        ))}
      </ul>
      <ResumeAddButton surface="desc" onClick={addLine}>
        + 增加
      </ResumeAddButton>
    </>
  );
}