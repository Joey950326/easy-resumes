"use client";

import type { ComponentProps } from "react";

import { Button } from "@/components/ui/button";
import { resumeDestroyButtonClass } from "@/lib/resume/resume-editor-button";
import { cn } from "@/lib/utils";

function DeleteMinusIcon() {
  return (
    <svg
      className="delete-minus-icon"
      viewBox="0 0 16 16"
      width={14}
      height={14}
      aria-hidden
    >
      <circle cx={8} cy={8} r={7} fill="none" stroke="currentColor" strokeWidth={1.25} />
      <path d="M5 8h6" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    </svg>
  );
}

type DeleteRowHintProps = ComponentProps<typeof Button>;

export function DeleteRowHint({ className, type = "button", children, ...props }: DeleteRowHintProps) {
  return (
    <Button
      type={type}
      variant="ghost"
      size="icon"
      className={cn(resumeDestroyButtonClass(), className)}
      {...props}
    >
      {children ?? <DeleteMinusIcon />}
    </Button>
  );
}