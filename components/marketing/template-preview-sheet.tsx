import type { TemplateSkin } from "@/lib/marketing/template-skin";

export function TemplatePreviewSheet({ skin }: { skin: TemplateSkin }) {
  if (skin === "two") {
    return (
      <div className="template-preview-sheet mini-two grid h-full grid-cols-[0.34fr_0.66fr] gap-1.5">
        <div className="rounded bg-[#1f2937] p-1.5 text-white">
          <div className="mb-1 text-[11px] font-bold">A</div>
          <div className="mb-0.5 h-[3px] rounded-full bg-white/30" />
          <div className="mb-1 h-[3px] w-[62%] rounded-full bg-white/30" />
          <div className="text-[7px] font-bold uppercase">SKILL</div>
        </div>
        <div className="pt-0.5">
          <div className="text-[7px] font-bold uppercase">EXP</div>
          <div className="mb-0.5 h-[3px] rounded-full bg-[#e8e6df]" />
        </div>
      </div>
    );
  }

  if (skin === "creative") {
    return (
      <div className="template-preview-sheet mini-creative border-l-8 border-[#ff6b00]">
        <div className="mb-0.5 text-[12px] font-bold text-[#ff6b00]">Name</div>
        <div className="mb-1.5 text-[7px] text-[#6b7280]">Role</div>
        <div className="text-[7px] font-bold uppercase">WORK</div>
      </div>
    );
  }

  return (
    <div className="template-preview-sheet mini-classic">
      <div className="mb-0.5 text-[11px] font-bold">Name</div>
      <div className="mb-1.5 text-[7px] text-[#6b7280]">Role title</div>
      <div className="my-1.5 h-px bg-[#d1d5db]" />
      <div className="text-[7px] font-bold uppercase">SUMMARY</div>
    </div>
  );
}