import dynamic from "next/dynamic";
import { Suspense } from "react";

import { DEFAULT_RESUME_JSON_PATH } from "@/lib/resume/constants";

const EditorPageClient = dynamic(
  () =>
    import("@/components/editor/editor-page-client").then((mod) => ({
      default: mod.EditorPageClient,
    })),
  {
    loading: () => (
      <div className="flex min-h-screen items-center justify-center bg-muted text-foreground">
        Loading…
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
      <Suspense
        fallback={
          <div className="marketing-app flex min-h-screen items-center justify-center text-[var(--doodle-muted)]">
            Loading…
          </div>
        }
      >
        <EditorPageClient />
      </Suspense>
    </>
  );
}