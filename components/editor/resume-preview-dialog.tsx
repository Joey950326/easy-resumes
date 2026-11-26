"use client";

import { useCallback, useLayoutEffect, useRef } from "react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cloneResumeForPreview } from "@/lib/resume/export";

type ResumePreviewDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function mountPreviewInto(host: HTMLDivElement): void {
  const clone = cloneResumeForPreview();
  host.innerHTML = "";
  if (clone) {
    host.appendChild(clone);
    return;
  }
  host.innerHTML =
    '<p class="px-6 py-10 text-center text-sm text-[#666]">暂无简历内容，请等待模板加载完成后再预览。</p>';
}

export function ResumePreviewDialog({ open, onOpenChange }: ResumePreviewDialogProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const openRef = useRef(open);
  openRef.current = open;

  const paintPreview = useCallback(() => {
    if (!openRef.current || !mountRef.current) return;
    mountPreviewInto(mountRef.current);
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    paintPreview();
    if (mountRef.current) return;
    const id = requestAnimationFrame(() => {
      paintPreview();
    });
    return () => cancelAnimationFrame(id);
  }, [open, paintPreview]);

  const handleMountRef = useCallback(
    (node: HTMLDivElement | null) => {
      mountRef.current = node;
      if (node && openRef.current) {
        mountPreviewInto(node);
      }
    },
    [],
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[calc(100vh-4rem)] overflow-y-auto"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <DialogTitle className="sr-only">简历预览</DialogTitle>
        <div
          id="previewContent"
          ref={handleMountRef}
          className="resume-preview-content mx-auto max-w-[900px] bg-white shadow-[0_10px_40px_rgba(0,0,0,0.3)]"
        />
      </DialogContent>
    </Dialog>
  );
}