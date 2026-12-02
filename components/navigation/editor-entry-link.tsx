"use client";

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { DEFAULT_RESUME_JSON_PATH } from "@/lib/resume/constants";

type EditorEntryLinkProps = {
  href: string;
  children: ReactNode;
  buttonProps?: Omit<ComponentProps<typeof Button>, "asChild" | "children">;
};

export function preloadEditorRoute() {
  if (typeof window === "undefined") return;
  void import("@/components/editor/editor-page-client");
  void fetch(DEFAULT_RESUME_JSON_PATH, { credentials: "same-origin" });
}

export function EditorEntryLink({ href, children, buttonProps }: EditorEntryLinkProps) {
  return (
    <Button
      asChild
      {...buttonProps}
      onMouseEnter={preloadEditorRoute}
      onFocus={preloadEditorRoute}
    >
      <Link href={href} prefetch>
        {children}
      </Link>
    </Button>
  );
}