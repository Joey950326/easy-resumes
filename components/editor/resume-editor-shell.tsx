"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import "@/components/resume/resume-document.css";
import { RESUME_STORAGE_KEY } from "@/lib/resume/constants";
import {
  applyResumeSnapshot,
  fetchDefaultResumeSnapshot,
  parseResumeSnapshotJson,
  type ResumeSnapshot,
} from "@/lib/resume/snapshot";
import { appAlert, appConfirm } from "@/lib/ui/app-messages";

type ResumeEditorContextValue = {
  applyLoadedSnapshot: (snapshot: ResumeSnapshot) => void;
  isSnapshotMode: boolean;
  loadedSnapshot: ResumeSnapshot | null;
  mountKey: number;
};

const ResumeEditorContext = createContext<ResumeEditorContextValue | null>(null);

export function useResumeEditorShell(): ResumeEditorContextValue {
  const ctx = useContext(ResumeEditorContext);
  if (!ctx) {
    throw new Error("useResumeEditorShell must be used within ResumeEditorProvider");
  }
  return ctx;
}

function SnapshotResumeMount({
  snapshot,
  mountKey,
}: {
  snapshot: ResumeSnapshot;
  mountKey: number;
}) {
  const appliedRef = useRef<string | null>(null);

  useEffect(() => {
    const signature = `${mountKey}:${snapshot.html.length}:${snapshot.photo.length}`;
    if (appliedRef.current === signature) return;
    appliedRef.current = signature;
    applyResumeSnapshot(snapshot);
  }, [snapshot, mountKey]);

  return (
    <div id="resume-container">
      <div className="resume" id="resume" />
    </div>
  );
}

export function ResumeEditorProvider({ children }: { children: ReactNode }) {
  const [loadedSnapshot, setLoadedSnapshot] = useState<ResumeSnapshot | null>(null);
  const [mountKey, setMountKey] = useState(0);
  const restorePrompted = useRef(false);

  const applyLoadedSnapshot = useCallback((snapshot: ResumeSnapshot) => {
    setLoadedSnapshot(snapshot);
    setMountKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (restorePrompted.current) return;
    restorePrompted.current = true;

    let cancelled = false;
    const defaultSnapshotPromise = fetchDefaultResumeSnapshot();

    const timer = window.setTimeout(() => {
      void (async () => {
        const data = localStorage.getItem(RESUME_STORAGE_KEY);
        if (
          data &&
          (await appConfirm("检测到上次保存的简历，是否加载？", {
            title: "恢复草稿",
            confirmLabel: "加载",
          }))
        ) {
          try {
            applyLoadedSnapshot(parseResumeSnapshotJson(data));
            return;
          } catch {
            /* ignore corrupt draft */
          }
        }

        try {
          const defaults = await defaultSnapshotPromise;
          if (!cancelled) applyLoadedSnapshot(defaults);
        } catch {
          if (!cancelled) {
            await appAlert("无法加载默认模板，请刷新页面重试");
          }
        }
      })();
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [applyLoadedSnapshot]);

  const value: ResumeEditorContextValue = {
    applyLoadedSnapshot,
    isSnapshotMode: loadedSnapshot !== null,
    loadedSnapshot,
    mountKey,
  };

  return (
    <ResumeEditorContext.Provider value={value}>{children}</ResumeEditorContext.Provider>
  );
}

export function ResumeEditorView() {
  const { loadedSnapshot, mountKey } = useResumeEditorShell();

  if (loadedSnapshot === null) {
    return (
      <div className="resume-loading-shell" aria-busy="true">
        正在加载简历模板…
      </div>
    );
  }
  return (
    <SnapshotResumeMount key={mountKey} snapshot={loadedSnapshot} mountKey={mountKey} />
  );
}