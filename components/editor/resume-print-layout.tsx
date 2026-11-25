"use client";

import { useEffect } from "react";

import { onAfterPrint, onBeforePrint } from "@/lib/resume/export";

export function ResumePrintLayout() {
  useEffect(() => {
    window.addEventListener("beforeprint", onBeforePrint);
    window.addEventListener("afterprint", onAfterPrint);
    return () => {
      window.removeEventListener("beforeprint", onBeforePrint);
      window.removeEventListener("afterprint", onAfterPrint);
    };
  }, []);

  return null;
}