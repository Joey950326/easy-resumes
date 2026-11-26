"use client";

import Link from "next/link";
import { FilePenLine } from "lucide-react";

import { EditorToolbar } from "@/components/editor/editor-toolbar";
import { ResumePrintLayout } from "@/components/editor/resume-print-layout";
import {
  ResumeEditorProvider,
  ResumeEditorView,
} from "@/components/editor/resume-editor-shell";
import { Button } from "@/components/ui/button";

export function EditorPageClient() {
  return (
    <ResumeEditorProvider>
      <ResumePrintLayout />
      <div className="flex min-h-screen flex-col bg-[#f0f2f5]">
        <header className="resume-editor-chrome border-b border-[#ddd] bg-white shadow-sm">
          <div className="mx-auto flex min-h-12 max-w-[940px] flex-wrap items-center justify-between gap-3 px-4 py-2">
            <div className="flex items-center gap-2">
              <FilePenLine className="size-5 text-muted-foreground" aria-hidden />
              <span className="font-semibold text-[#2c3e50]">简历编辑器</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <EditorToolbar />
              <Button asChild variant="ghost" size="sm">
                <Link href="/">返回首页</Link>
              </Button>
            </div>
          </div>
        </header>
        <main className="w-full flex-1 pb-8">
          <ResumeEditorView />
        </main>
      </div>
    </ResumeEditorProvider>
  );
}