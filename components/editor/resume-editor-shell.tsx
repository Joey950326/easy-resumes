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
import { useTranslation } from "react-i18next";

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
  const { t } = useTranslation("app");
  const [loadedSnapshot, setLoadedSnapshot] = useState<ResumeSnapshot | null>(null);
  const [mountKey, setMountKey] = useState(0);

  const applyLoadedSnapshot = useCallback((snapshot: ResumeSnapshot) => {
    setLoadedSnapshot(snapshot);
    setMountKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const defaultSnapshotPromise = fetchDefaultResumeSnapshot();

    void (async () => {
      const data = localStorage.getItem(RESUME_STORAGE_KEY);
      if (
        data &&
        (await appConfirm(t("messages.restoreDraftConfirm"), {
          title: t("messages.restoreDraftTitle"),
          confirmLabel: t("messages.restoreConfirmButton"),
        }))
      ) {
        try {
          if (!cancelled) applyLoadedSnapshot(parseResumeSnapshotJson(data));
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
          await appAlert(t("messages.defaultLoadError"));
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [applyLoadedSnapshot, t]);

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
  const { t } = useTranslation("app");
  const { loadedSnapshot, mountKey } = useResumeEditorShell();

  if (loadedSnapshot === null) {
    return (
      <div className="resume-loading-shell" aria-busy="true">
        {t("editor.loadingResume")}
      </div>
    );
  }
  return (
    <SnapshotResumeMount key={mountKey} snapshot={loadedSnapshot} mountKey={mountKey} />
  );
}