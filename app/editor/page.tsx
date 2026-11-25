import Link from "next/link";
import { FilePenLine } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function EditorPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-2">
            <FilePenLine className="size-5 text-muted-foreground" aria-hidden />
            <span className="font-semibold">简历编辑器</span>
          </div>
          <nav className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/">返回首页</Link>
            </Button>
          </nav>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>编辑器占位</CardTitle>
            <CardDescription>
              后续迭代将在此加载完整简历编辑界面。当前路由仅确认静态导出壳可用。
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              不会在此阶段向服务器提交简历 JSON（参见 ADR-0002）。
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}