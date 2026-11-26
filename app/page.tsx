import { EditorEntryLink } from "@/components/navigation/editor-entry-link";

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <span className="font-semibold tracking-tight">Easy Resumes</span>
          <EditorEntryLink href="/editor" buttonProps={{ variant: "outline", size: "sm" }}>
            进入编辑器
          </EditorEntryLink>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-6 px-4 py-16">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          在浏览器里编辑简历
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          数据保存在本机（localStorage 与 JSON 文件），不会上传到服务器。静态站点，
          符合客户端持久化设计。
        </p>
        <div>
          <EditorEntryLink href="/editor" buttonProps={{ size: "lg" }}>
            打开编辑器
          </EditorEntryLink>
        </div>
      </main>
    </div>
  );
}