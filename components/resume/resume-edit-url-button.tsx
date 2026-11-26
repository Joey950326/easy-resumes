"use client";

import type { ComponentProps } from "react";
import { Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import { resumeEditUrlButtonClass } from "@/lib/resume/resume-editor-button";
import { cn } from "@/lib/utils";

type ResumeEditUrlButtonProps = ComponentProps<typeof Button>;

export function ResumeEditUrlButton({ className, type = "button", ...props }: ResumeEditUrlButtonProps) {
  return (
    <Button
      type={type}
      variant="ghost"
      size="icon"
      title="在原字段编辑网址"
      className={cn(resumeEditUrlButtonClass(), className)}
      {...props}
    >
      <Pencil aria-hidden />
      <span className="sr-only">编辑链接</span>
    </Button>
  );
}