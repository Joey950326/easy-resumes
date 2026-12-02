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
import "@/components/resume/resume-document-classic.css";
import { RESUME_STORAGE_KEY } from "@/lib/resume/constants";
import type { ResumeLayoutId } from "@/lib/resume/layout";
import {
  applyResumeSnapshot,
  fetchDefaultResumeSnapshot,
  parseResumeSnapshotJson,
  snapshotMatchesLayout,
  type ResumeSnapshot,
} from "@/lib/resume/snapshot";
import { appAlert, appConfirm } from "@/lib/ui/app-messages";

type ResumeEditorContextValue = {
  applyLoadedSnapshot: (snapshot: ResumeSnapshot) => boolean;
  entryLayoutId: ResumeLayoutId;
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
    const signature = `${mountKey}:${snapshot.html.length}:${snapshot.photo.length}:${snapshot.layoutId}`;
    if (appliedRef.current === signature) return;
    appliedRef.current = signature;
    applyResumeSnapshot(snapshot);
  }, [snapshot, mountKey]);

  return (
    <div id="resume-container">
      <div className="resume" id="resume" data-layout={snapshot.layoutId} />
    </div>
  );
}

export function ResumeEditorProvider({
  children,
  entryLayoutId,
}: {
  children: ReactNode;
  entryLayoutId: ResumeLayoutId;
}) {
  const { t } = useTranslation("app");
  const [loadedSnapshot, setLoadedSnapshot] = useState<ResumeSnapshot | null>(null);
  const [mountKey, setMountKey] = useState(0);

  const applyLoadedSnapshot = useCallback(
    (snapshot: ResumeSnapshot): boolean => {
      if (!snapshotMatchesLayout(snapshot, entryLayoutId)) {
        void appAlert(
          t("messages.layoutMismatch", {
            fileLayout:
              snapshot.layoutId === "classic"
                ? t("home.templates.classic.name")
                : t("home.templates.two.name"),
            entryLayout:
              entryLayoutId === "classic"
                ? t("home.templates.classic.name")
                : t("home.templates.two.name"),
          }),
        );
        return false;
      }
      setLoadedSnapshot(snapshot);
      setMountKey((k) => k + 1);
      return true;
    },
    [entryLayoutId, t],
  );

  useEffect(() => {
    let cancelled = false;
    const defaultSnapshotPromise = fetchDefaultResumeSnapshot(undefined, entryLayoutId);

    void (async () => {
      const data = localStorage.getItem(RESUME_STORAGE_KEY);
      if (data) {
        try {
          const draft = parseResumeSnapshotJson(data);
          if (
            snapshotMatchesLayout(draft, entryLayoutId) &&
            (await appConfirm(t("messages.restoreDraftConfirm"), {
              title: t("messages.restoreDraftTitle"),
              confirmLabel: t("messages.restoreConfirmButton"),
            }))
          ) {
            if (!cancelled) applyLoadedSnapshot(draft);
            return;
          }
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
  }, [applyLoadedSnapshot, entryLayoutId, t]);

  const value: ResumeEditorContextValue = {
    applyLoadedSnapshot,
    entryLayoutId,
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