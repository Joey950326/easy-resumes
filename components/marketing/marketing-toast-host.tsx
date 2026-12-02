"use client";

import { useEffect, useState } from "react";

import {
  subscribeMarketingToast,
  type MarketingToastPayload,
} from "@/lib/ui/marketing-toast";

type ToastItem = MarketingToastPayload & { id: number };

const DISMISS_MS = 2600;

export function MarketingToastHost() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    return subscribeMarketingToast((payload) => {
      const id = Date.now();
      setToasts((prev) => [...prev, { ...payload, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, DISMISS_MS);
    });
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      className="toast-host-doodle"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => (
        <div key={toast.id} className="toast-doodle" role="status">
          <span className="toast-dot-doodle" aria-hidden="true" />
          <div>
            <strong>{toast.title}</strong>
            {toast.body ? <span>{toast.body}</span> : null}
          </div>
        </div>
      ))}
    </div>
  );
}