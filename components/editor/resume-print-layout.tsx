"use client";

import { useEffect } from "react";

export function ResumePrintLayout() {
  useEffect(() => {
    let cancelled = false;
    let removeListeners: (() => void) | undefined;

    void import("@/lib/resume/export").then((mod) => {
      if (cancelled) return;
      const { onBeforePrint, onAfterPrint } = mod;
      window.addEventListener("beforeprint", onBeforePrint);
      window.addEventListener("afterprint", onAfterPrint);
      removeListeners = () => {
        window.removeEventListener("beforeprint", onBeforePrint);
        window.removeEventListener("afterprint", onAfterPrint);
      };
    });

    return () => {
      cancelled = true;
      removeListeners?.();
    };
  }, []);

  return null;
}