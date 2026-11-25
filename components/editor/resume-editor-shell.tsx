"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { ResumeDocument } from "@/components/resume/ResumeDocument";
import "@/components/resume/resume-document.css";
import { RESUME_STORAGE_KEY } from "@/lib/resume/constants";
import { uninstallLegacyResumeGlobals } from "@/lib/resume/dom-rebind";
import {
  applyResumeSnapshot,
  parseResumeSnapshotJson,
  type ResumeSnapshot,
} from "@/lib/resume/snapshot";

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
    const data = localStorage.getItem(RESUME_STORAGE_KEY);
    if (!data) return;

    const timer = window.setTimeout(() => {
      if (!window.confirm("检测到上次保存的简历，是否加载？")) return;
      try {
        const obj = parseResumeSnapshotJson(data);
        applyLoadedSnapshot(obj);
      } catch {
        /* ignore corrupt draft */
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [applyLoadedSnapshot]);

  useEffect(() => {
    if (loadedSnapshot === null) {
      uninstallLegacyResumeGlobals();
    }
  }, [loadedSnapshot]);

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
  const sessionId = useId();
  const { loadedSnapshot, mountKey } = useResumeEditorShell();

  if (loadedSnapshot === null) {
    return <ResumeDocument key={`react-${sessionId}`} />;
  }
  return (
    <SnapshotResumeMount key={mountKey} snapshot={loadedSnapshot} mountKey={mountKey} />
  );
}