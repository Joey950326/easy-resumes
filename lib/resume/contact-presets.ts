export type ContactIcon =
  | { kind: "emoji"; emoji: string }
  | { kind: "github" }
  | { kind: "linkedin" }
  | { kind: "upwork" };

export type ContactLinkItem = {
  id: string;
  icon: ContactIcon;
  label: string;
  href: string;
};

type ContactTagPreset = {
  icon: ContactIcon;
  label: string;
  href: string;
};

export const CONTACT_TAG_PRESETS = {
  website: {
    icon: { kind: "emoji", emoji: "🌐" },
    label: "个人网站",
    href: "https://yourwebsite.com",
  },
  github: {
    icon: { kind: "github" },
    label: "GitHub",
    href: "https://github.com/yourname",
  },
  leetcode: {
    icon: { kind: "emoji", emoji: "💻" },
    label: "LeetCode",
    href: "https://leetcode.com/u/yourname",
  },
  linkedin: {
    icon: { kind: "linkedin" },
    label: "LinkedIn",
    href: "https://linkedin.com/in/yourname",
  },
  upwork: {
    icon: { kind: "upwork" },
    label: "Upwork",
    href: "https://www.upwork.com/freelancers/~yourid",
  },
} as const satisfies Record<string, ContactTagPreset>;

export type ContactPresetKey = keyof typeof CONTACT_TAG_PRESETS;

export function presetToContactLink(presetKey: ContactPresetKey): Omit<ContactLinkItem, "id"> {
  const preset = CONTACT_TAG_PRESETS[presetKey];
  return {
    icon: preset.icon,
    label: preset.label,
    href: preset.href,
  };
}