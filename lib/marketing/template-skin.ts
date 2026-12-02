export const TEMPLATE_SKINS = ["classic", "two", "creative"] as const;

export type TemplateSkin = (typeof TEMPLATE_SKINS)[number];

export const DEFAULT_TEMPLATE_SKIN: TemplateSkin = "two";

export function parseTemplateSkin(
  raw: string | null | undefined,
): TemplateSkin {
  if (raw === "classic" || raw === "two" || raw === "creative") {
    return raw;
  }
  return DEFAULT_TEMPLATE_SKIN;
}

export function templateSkinNameKey(skin: TemplateSkin): `home.templates.${TemplateSkin}.name` {
  return `home.templates.${skin}.name`;
}

export type TemplateCardMeta = {
  skin: TemplateSkin;
  /** Marketing-only Pro lock styling (creative). */
  proDisplay: boolean;
  featured: boolean;
};

export const TEMPLATE_CARDS: TemplateCardMeta[] = [
  { skin: "classic", proDisplay: false, featured: false },
  { skin: "two", proDisplay: false, featured: true },
  { skin: "creative", proDisplay: true, featured: false },
];

export function editorHrefForSkin(skin: TemplateSkin): string {
  return `/editor?skin=${skin}`;
}