"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";
import {
  registerAppMessageBridge,
  unregisterAppMessageBridge,
  type AppMessageRequest,
} from "@/lib/ui/app-messages";

export function AppMessageHost() {
  const [active, setActive] = useState<AppMessageRequest | null>(null);
  const activeRef = useRef<AppMessageRequest | null>(null);
  const queueRef = useRef<AppMessageRequest[]>([]);

  activeRef.current = active;

  const dequeue = useCallback(() => {
    const next = queueRef.current.shift() ?? null;
    setActive(next);
  }, []);

  const enqueue = useCallback((request: AppMessageRequest) => {
    if (!activeRef.current) setActive(request);
    else queueRef.current.push(request);
  }, []);

  useEffect(() => {
    registerAppMessageBridge({ enqueue });
    return () => unregisterAppMessageBridge();
  }, [enqueue]);

  function releaseDialogScrollLock() {
    document.body.style.removeProperty("pointer-events");
    document.body.style.removeProperty("overflow");
    document.body.style.removeProperty("padding-right");
  }

  function finishCurrent(result?: boolean) {
    if (!active) return;
    if (active.kind === "alert") active.resolve();
    else active.resolve(result === true);
    dequeue();
    queueMicrotask(releaseDialogScrollLock);
  }

  const open = active !== null;

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && active) {
          if (active.kind === "confirm") finishCurrent(false);
          else finishCurrent();
        }
      }}
    >
      {active ? (
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{active.title}</AlertDialogTitle>
            <AlertDialogDescription className="whitespace-pre-wrap">
              {active.message}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {active.kind === "confirm" ? (
              <>
                <AlertDialogCancel onClick={() => finishCurrent(false)}>
                  {active.cancelLabel}
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => finishCurrent(true)}
                  className={
                    active.destructive
                      ? buttonVariants({ variant: "destructive" })
                      : undefined
                  }
                >
                  {active.confirmLabel}
                </AlertDialogAction>
              </>
            ) : (
              <AlertDialogAction onClick={() => finishCurrent()}>确定</AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      ) : null}
    </AlertDialog>
  );
}