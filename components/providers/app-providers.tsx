"use client";

import type { ReactNode } from "react";

import { AppMessageHost } from "@/components/providers/app-message-host";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <AppMessageHost />
    </>
  );
}