import dynamic from "next/dynamic";

import { DEFAULT_RESUME_JSON_PATH } from "@/lib/resume/constants";

const EditorPageClient = dynamic(
  () =>
    import("@/components/editor/editor-page-client").then((mod) => ({
      default: mod.EditorPageClient,
    })),
  {
    loading: () => (
      <div className="flex min-h-screen items-center justify-center bg-[#f0f2f5] text-[#2c3e50]">
        正在加载编辑器…
      </div>
    ),
  },
);

export default function EditorPage() {
  return (
    <>
      <link
        rel="preload"
        href={DEFAULT_RESUME_JSON_PATH}
        as="fetch"
        crossOrigin="anonymous"
      />
      <EditorPageClient />
    </>
  );
}