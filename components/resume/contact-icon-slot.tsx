import { GitHubIcon } from "@/components/resume/github-icon";
import type { ContactIcon } from "@/lib/resume/contact-presets";

type ContactIconSlotProps = {
  icon: ContactIcon;
};

export function ContactIconSlot({ icon }: ContactIconSlotProps) {
  if (icon.kind === "github") {
    return (
      <span className="sidebar-info-icon" aria-hidden="true">
        <GitHubIcon />
      </span>
    );
  }

  if (icon.kind === "linkedin") {
    return (
      <span className="sidebar-info-icon linkedin-mark" aria-hidden="true">
        in
      </span>
    );
  }

  if (icon.kind === "upwork") {
    return (
      <span className="sidebar-info-icon upwork-mark" aria-hidden="true">
        U
      </span>
    );
  }

  return (
    <span className="sidebar-info-icon" aria-hidden="true">
      {icon.emoji}
    </span>
  );
}