"use client";

import { TemplateCard } from "@/components/marketing/template-card";
import { TEMPLATE_CARDS } from "@/lib/marketing/template-skin";

export function TemplateGrid() {
  return (
    <div className="template-grid" role="list">
      {TEMPLATE_CARDS.map((meta) => (
        <div key={meta.skin} role="listitem">
          <TemplateCard meta={meta} />
        </div>
      ))}
    </div>
  );
}