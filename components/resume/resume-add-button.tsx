"use client";

import type { ComponentProps } from "react";

import { Button } from "@/components/ui/button";
import {
  resumeAddButtonClass,
  type ResumeAddButtonSurface,
} from "@/lib/resume/resume-editor-button";
import { cn } from "@/lib/utils";

type ResumeAddButtonProps = Omit<ComponentProps<typeof Button>, "variant" | "size"> & {
  surface?: ResumeAddButtonSurface;
};

export function ResumeAddButton({
  surface = "main",
  className,
  type = "button",
  ...props
}: ResumeAddButtonProps) {
  return (
    <Button
      type={type}
      variant="outline"
      size="sm"
      className={cn(resumeAddButtonClass(surface), className)}
      {...props}
    />
  );
}