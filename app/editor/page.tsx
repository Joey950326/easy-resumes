import Link from "next/link";
import { FilePenLine } from "lucide-react";

import { ResumeDocument } from "@/components/resume/ResumeDocument";
import { Button } from "@/components/ui/button";

export default function EditorPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f0f2f5]">
      <header className="border-b border-[#ddd] bg-white shadow-sm">
        <div className="mx-auto flex h-12 max-w-[940px] items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-2">
            <FilePenLine className="size-5 text-muted-foreground" aria-hidden />
            <span className="font-semibold text-[#2c3e50]">简历编辑器</span>
          </div>
          <nav className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/">返回首页</Link>
            </Button>
          </nav>
        </div>
      </header>
      <main className="w-full flex-1 pb-8">
        <ResumeDocument />
      </main>
    </div>
  );
}