"use client";

import type { ComponentProps } from "react";
import { CircleX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { resumeDestroyButtonClass } from "@/lib/resume/resume-editor-button";
import { cn } from "@/lib/utils";

type DeleteBlockHintTarget =
  | "delete-job-hint"
  | "delete-skill-group-hint"
  | "delete-education-hint"
  | "delete-photo-hint";

type DeleteJobHintProps = ComponentProps<typeof Button> & {
  /** Which absolute-positioned block delete control (job vs skill group). */
  target?: DeleteBlockHintTarget;
  srLabel?: string;
};

/** Removes an entire repeatable block (job or skill group), not a single row. */
export function DeleteJobHint({
  className,
  type = "button",
  target = "delete-job-hint",
  srLabel,
  ...props
}: DeleteJobHintProps) {
  const label =
    srLabel ??
    (target === "delete-skill-group-hint"
      ? "删除此专业"
      : target === "delete-education-hint"
        ? "删除此教育经历"
        : target === "delete-photo-hint"
          ? "删除头像"
          : "删除此工作经历");

  return (
    <Button
      type={type}
      variant="ghost"
      size="icon"
      className={cn(resumeDestroyButtonClass(target), className)}
      {...props}
    >
      <CircleX aria-hidden />
      <span className="sr-only">{label}</span>
    </Button>
  );
}