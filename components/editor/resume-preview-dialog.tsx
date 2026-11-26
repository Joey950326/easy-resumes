"use client";

import { useEffect, useRef } from "react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cloneResumeForPreview } from "@/lib/resume/export";

type ResumePreviewDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ResumePreviewDialog({ open, onOpenChange }: ResumePreviewDialogProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !mountRef.current) return;
    const clone = cloneResumeForPreview();
    const host = mountRef.current;
    host.innerHTML = "";
    if (clone) host.appendChild(clone);
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[calc(100vh-4rem)] overflow-y-auto"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <DialogTitle className="sr-only">简历预览</DialogTitle>
        <div
          id="previewContent"
          ref={mountRef}
          className="resume-preview-content mx-auto max-w-[900px] bg-white shadow-[0_10px_40px_rgba(0,0,0,0.3)]"
        />
      </DialogContent>
    </Dialog>
  );
}