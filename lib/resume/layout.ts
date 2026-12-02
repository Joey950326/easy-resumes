export const RESUME_LAYOUT_IDS = ["two", "classic"] as const;

export type ResumeLayoutId = (typeof RESUME_LAYOUT_IDS)[number];

export const SNAPSHOT_VERSION_WITH_LAYOUT = 2;

export function isResumeLayoutId(value: string): value is ResumeLayoutId {
  return value === "two" || value === "classic";
}

export function resumeLayoutFromTemplateSkin(skin: string | null | undefined): ResumeLayoutId {
  return skin === "classic" ? "classic" : "two";
}

export function readResumeLayoutFromDom(resume: HTMLElement | null): ResumeLayoutId {
  const attr = resume?.getAttribute("data-layout");
  return attr === "classic" ? "classic" : "two";
}