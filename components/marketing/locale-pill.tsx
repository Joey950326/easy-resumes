"use client";

import { LocaleSwitcher } from "@/components/editor/locale-switcher";

export function LocalePill() {
  return (
    <div className="lang-switch-doodle" role="group" aria-label="UI locale">
      <LocaleSwitcher variant="doodle" />
    </div>
  );
}